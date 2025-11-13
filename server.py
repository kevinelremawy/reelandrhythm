from flask import Flask, request, jsonify
from flask_cors import CORS
import smtplib
import os
from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

@app.route("/send-invoice", methods=["POST"])
def send_invoice():
    data = request.json
    email = data.get("email")
    items = data.get("items", [])

    if not email or not items:
        return jsonify({"success": False, "message": "Missing email or items."}), 400

    try:
        msg = EmailMessage()
        msg["Subject"] = "Your Reel & Rhythm Invoice"
        msg["From"] = os.getenv("EMAIL_SENDER")
        msg["To"] = email

        # Plain text fallback
        msg.set_content("This is an HTML email. If you're seeing this, your email client doesn't support HTML.")

        # HTML version
        msg.add_alternative(f"""
        <html>
          <body style="font-family: Arial, sans-serif; padding: 20px;">
            <h2 style="color: #e67300;">🎬 Thank you for renting with Reel & Rhythm!</h2>
            <p>Here's a summary of your requested invoice:</p>
            <ul style="line-height: 1.6;">
              {''.join(f"<li>{item}</li>" for item in items)}
            </ul>
            <p>We'll be in touch with payment and delivery details soon.</p>
            <hr>
            <footer style="font-size: 0.9em; color: #555;">&copy; 2025 Reel & Rhythm</footer>
          </body>
        </html>
        """, subtype='html')

        # Send the email
        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as smtp:
            smtp.login(os.getenv("EMAIL_SENDER"), os.getenv("EMAIL_PASSWORD"))
            smtp.send_message(msg)

        return jsonify({"success": True, "message": "Invoice sent."})

    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True)
