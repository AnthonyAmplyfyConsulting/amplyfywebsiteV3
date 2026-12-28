# AMPLYFY

Serve the repository root as a static site over HTTPS. The page uses local fonts and artwork. The harbor illustration credit is in the Terms dialog.

## Inquiry delivery

The form opens an email draft until a Google web app is configured in app.js. The Google Apps Script source in this repository is a template. Do not commit private sheet IDs, OAuth credentials or visitor data.

1. Use a private Google Sheet with a tab named Inquiries and columns Received (ET), Name, Email, Brand or website, Project description, Notification, Submission ID.
2. Open Extensions → Apps Script, copy google-apps-script/Code.gs, set SHEET_ID in the Google editor and run authorize as the sheet owner. Review the mail and spreadsheet permissions.
3. Deploy as a web app executing as the owner, with access for anyone. Copy the public /exec URL into endpoint in app.js. Deploy the updated site.
4. Test while signed out. Confirm the new row, the notification in the receiving inbox and the Reply-To address. The form confirms a saved row. Sent means Google accepted the mail request. Check rows marked Pending or Check email manually.
