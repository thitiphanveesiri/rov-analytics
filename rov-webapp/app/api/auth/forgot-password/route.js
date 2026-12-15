// app/api/auth/forgot-password/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Resend } from "resend";
import crypto from "crypto";
import { checkRateLimit, getIP } from "@/lib/rateLimit";

// ป้องกัน brute force: จำกัด 3 request ต่อ email ต่อ 15 นาที
// (ใช้ Upstash Redis ถ้าตั้งค่าไว้ ไม่งั้น fallback เป็น in-memory ต่อ instance)

export async function POST(req) {
  try {
    // จำกัดตาม IP ด้วย กันการวนหลายอีเมลเพื่อยิงเมลรัว
    if (!(await checkRateLimit(`reset-ip:${getIP(req)}`, 10, 15 * 60))) {
      return NextResponse.json({ error: "ส่ง request บ่อยเกินไป กรุณารอ 15 นาทีแล้วลองใหม่" }, { status: 429 });
    }

    const { email } = await req.json();
    if (typeof email !== "string" || !email || email.length > 320) return NextResponse.json({ error: "กรุณากรอกอีเมล" }, { status: 400 });

    const normalizedEmail = email.toLowerCase().trim();

    if (!(await checkRateLimit(`reset:${normalizedEmail}`, 3, 15 * 60))) {
      return NextResponse.json(
        { error: "ส่ง request บ่อยเกินไป กรุณารอ 15 นาทีแล้วลองใหม่" },
        { status: 429 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (user) {
      const token = crypto.randomBytes(32).toString("hex");
      const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 ชั่วโมง

      await prisma.user.update({
        where: { email: normalizedEmail },
        data: { resetToken: token, resetTokenExpiry: expiry },
      });

      const resetUrl = `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`;

      // ── ส่ง Email ผ่าน Resend ──
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error: sendError } = await resend.emails.send({
        // onboarding@resend.dev ส่งได้แค่อีเมลเจ้าของบัญชี Resend — ตั้ง RESEND_FROM เป็นโดเมนที่ยืนยันแล้ว
        from: process.env.RESEND_FROM || "RoV Analytics <onboarding@resend.dev>",
        to: normalizedEmail,
        subject: "🔑 รีเซ็ตรหัสผ่าน RoV Pro Team Analytics",
        html: `
          <div style="font-family:'Segoe UI',sans-serif;max-width:480px;margin:0 auto;
            background:#121312;color:#ecebe4;padding:32px;border-radius:16px">
            <div style="text-align:center;margin-bottom:24px">
              <div style="font-size:36px">🦅</div>
              <div style="font-weight:900;font-size:18px;color:#f2925a;letter-spacing:1px">
                PRO TEAM ANALYTICS
              </div>
            </div>
            <p style="color:#ecebe4;font-size:15px;line-height:1.6">
              สวัสดีครับ มีคำขอรีเซ็ตรหัสผ่านสำหรับบัญชี <strong>${normalizedEmail}</strong>
            </p>
            <p style="color:#8e9187;font-size:13px">
              กดปุ่มด้านล่างเพื่อตั้งรหัสผ่านใหม่ ลิงก์นี้จะหมดอายุใน <strong style="color:#ecebe4">1 ชั่วโมง</strong>
            </p>
            <div style="text-align:center;margin:28px 0">
              <a href="${resetUrl}"
                style="background:linear-gradient(135deg,#b4471a,#f2925a);color:#fff;
                  text-decoration:none;padding:14px 32px;border-radius:10px;
                  font-weight:800;font-size:15px;display:inline-block">
                🔐 ตั้งรหัสผ่านใหม่
              </a>
            </div>
            <p style="color:#8e9187;font-size:11px;text-align:center">
              ถ้าคุณไม่ได้ขอรีเซ็ตรหัสผ่าน ไม่ต้องทำอะไร อีเมลนี้จะหมดอายุเองใน 1 ชั่วโมง
            </p>
            <hr style="border:none;border-top:1px solid #33362f;margin:20px 0"/>
            <p style="color:#8e9187;font-size:10px;text-align:center">
              หรือ copy ลิงก์นี้ไปเปิดในเบราว์เซอร์:<br/>
              <span style="color:#f2925a;word-break:break-all">${resetUrl}</span>
            </p>
          </div>
        `,
      });
      // log อย่างเดียว ไม่เปลี่ยน response — กันเดาว่าอีเมลไหนมีบัญชี
      if (sendError) console.error("reset email failed:", sendError);
    }

    return NextResponse.json({
      ok: true,
      message: "ถ้าอีเมลนี้มีในระบบ เราจะส่งลิงก์รีเซ็ตรหัสผ่านให้",
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "เกิดข้อผิดพลาด ลองใหม่อีกครั้ง" }, { status: 500 });
  }
}
