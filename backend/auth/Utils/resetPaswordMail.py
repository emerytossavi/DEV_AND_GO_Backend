import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from dotenv import load_dotenv

load_dotenv()

def send_reset_password(to_email, token):
    smtp_server = os.getenv("MAIL_SERVER", "smtp.gmail.com")
    smtp_port = int(os.getenv("MAIL_PORT", 587))
    from_email = os.getenv("MAIL_FROM", "noreply@localhost")
    username = os.getenv("MAIL_USERNAME")
    password = os.getenv("MAIL_PASSWORD")

    subject = "Réinitialisation de votre mot de passe"
    reset_link = f"http://localhost:5000/reset/{token}"

    html_body = f"""
    <html>
    <body style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px;">
        <h2 style="color: #333;">Réinitialisation de votre mot de passe</h2>
        <p>Bonjour,</p>
        <p>Nous avons reçu une demande de réinitialisation de votre mot de passe. Si vous êtes à l'origine de cette demande, cliquez sur le bouton ci-dessous :</p>
        <a href="{reset_link}" 
           style="display: inline-block; padding: 10px 20px; background-color: #e53e3e; color: white; text-decoration: none; border-radius: 5px; margin-top: 10px;">
           Réinitialiser mon mot de passe
        </a>
        <p style="margin-top: 20px; font-size: 0.9em; color: #666;">Ce lien expirera dans 1 heure. Si vous n'avez pas fait cette demande, ignorez simplement cet email.</p>
    </body>
    </html>
    """

    msg = MIMEMultipart("alternative")
    msg["From"] = from_email
    msg["To"] = to_email
    msg["Subject"] = subject 
    msg.attach(MIMEText(html_body, "html"))

    try:
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.set_debuglevel(1)      
            server.starttls()              
            server.login(username, password)
            server.sendmail(from_email, to_email, msg.as_string())
        print(f"Email envoyé à {to_email}")
    except Exception as e:
        print(f"Erreur lors de l'envoi de l'email : {e}")
