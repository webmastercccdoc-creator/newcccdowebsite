<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New article posted</title>
</head>
<body style="font-family: Arial, Helvetica, sans-serif; background-color: #f6f8f7; color: #1f2937; line-height: 1.6; margin: 0; padding: 0;">
    <div style="max-width: 640px; margin: 0 auto; background: #ffffff; padding: 30px; border-radius: 8px;">
        <div style="text-align: center; padding-bottom: 20px;">
            <img src="https://citycollegecdo.edu.ph/ccdologo.png" alt="City College of CDO" style="max-width: 150px; height: auto;">
        </div>

        <h2 style="color: #0f5132; margin: 0 0 16px; font-size: 24px;">A New Article Has Been Posted</h2>

        <p style="margin: 0 0 16px; font-size: 16px;">
            A new article from the <strong>{{ $departmentName }}</strong> department is now available.
        </p>

        <p style="margin: 0 0 24px; font-size: 16px;">
            <strong>{{ $articleTitle }}</strong>
        </p>

        <p style="margin: 0 0 24px; font-size: 16px;">
            <a href="{{ $articleUrl }}" style="display: inline-block; padding: 10px 18px; border-radius: 6px; background-color: #0f5132; color: #ffffff; text-decoration: none;">
                Read the article
            </a>
        </p>

        <p style="margin: 0 0 24px; font-size: 13px; color: #6b7280;">
            If you wish to stop receiving these emails, you can turn off email notifications in your account settings.
        </p>

        <p style="margin: 24px 0 0; font-size: 15px; color: #4b5563;">
            Regards,<br>
            City College of CDO
        </p>
    </div>
</body>
</html>