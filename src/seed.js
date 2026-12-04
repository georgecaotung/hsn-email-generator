require('./config/env');
const { MongoClient } = require('mongodb');
const { logWithTimestamp } = require('./utils/logger');
const { resetTemplateCache } = require('./services/renderEmail');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'email_demo';
const COLLECTION = 'templates';

async function seedTemplates() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  const db = client.db(DB_NAME);
  const templates = db.collection(COLLECTION);

  // Parsed data from CSV (insert as-is; _id = TemplateCode)
  const sampleTemplates = [
    {
      _id: "AUTH_CANCEL",
      TemplateName: "Disconnected authentication",
      Subject: "{{BranchName}} has disconnected to {{SocialPlatform}}",
      Content: "<div style=\"width:100%;max-width:420px\"><div>Hello,</div><p><strong>{{BranchName}}</strong> have just disconnected their {{SocialPlatform}} out of HSN</p>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: null,
      BccUsers: "techsupport@homesocialnetwork.com"
    },
    {
      _id: "AUTH_EXPIRED",
      TemplateName: "Expired authentication",
      Subject: "{{BranchName}} - {{SocialPlatform}} connection has expired, reconnect needed",
      Content: "<div style=\"width:100%;max-width:420px\"><div>Hello,</div><p>The <strong>{{SocialPlatform}}</strong> connection for <strong>{{BranchName}}</strong> has stopped working. The client did not disconnect it: the access expired or was revoked, for example after a password change.</p>{{#if Reason}}<p>Reason given by {{SocialPlatform}}: <em>{{Reason}}</em></p>{{/if}}<p>Posting to {{SocialPlatform}} is paused for this branch until the client reconnects.</p></div>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: null,
      BccUsers: "techsupport@homesocialnetwork.com"
    },
    {
      _id: "AUTH_COMPLETE",
      TemplateName: "Completed Authentication a Social for branch",
      Subject: "{{BranchName}} has give access to {{SocialPlatform}}",
      Content: "<div style=\"width:100%;max-width:420px\"><div>Hello,</div><p><strong>{{BranchName}}</strong> have just give access their {{SocialPlatform}} to HSN</p>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: null,
      BccUsers: "techsupport@homesocialnetwork.com"
    },
    {
      _id: "AUTH_INVITE",
      TemplateName: "Social Authentication Invitation",
      Subject: "Social Media Authentication",
      Content: "<div style=\"width:100%;max-width:420px\"><div>Hello,</div><p>Please grant Home Social Network permission to connect to your business&rsquo;s Facebook, Instagram, LinkedIn &amp; X accounts for<strong> {{BranchName}}</strong></p><p>By connecting your social accounts you permit Home Social Network to post on your behalf and agree to our terms and conditions.</p><span style=\"color:red\"><strong><a style=\"color:red\" href=\"https://auth.homesocialnetwork.com/?exUserID={{BranchId}}\">Click here</a></strong></span>&nbsp;to start the authentication process.<p>If you have any further questions, please don&rsquo;t hesitate to contact us at&nbsp;<a href=\"mailto:hello@homesocialnetwork.com\"><span>hello@homesocialnetwork.com</span></a></p>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: "dom@homesocialnetwork.com",
      BccUsers: null
    },
    {
      _id: "FOR_SALE",
      TemplateName: "For Sale Post",
      Subject: "New social media post",
      Content: "<div style=\"width:100%;max-width:420px\"><div>Hello,</div><p class=\"p1\">Please find your last social media post (image attached) with the text bellow:</p><div style=\"width:100%;max-width:350px;border:1px solid #ddd;padding:20px\"><div>{{Summary}}</div><div>&nbsp;</div><div><strong>{{HashTags}}</strong></div></div></div><div>&nbsp;</div><div>&nbsp;</div><div>Thank you,</div><div><strong>Home Social Network Team<br></strong></div><p><img style=\"width:100%\" src=\"https://admin.homesocialnetwork.com/assets/images/hsn-sign.png\" alt=\"HSN-email-footer-1\"></p>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: "dom@homesocialnetwork.com",
      BccUsers: null
    },
    {
      _id: "LET_AGREED",
      TemplateName: "Let Agreed post",
      Subject: "New social media post",
      Content: "<div style=\"width:100%;max-width:420px\"><div>Hello,</div><p class=\"p1\">Please find your last social media post (image attached) with the text bellow:</p><div style=\"width:100%;max-width:350px;border:1px solid #ddd;padding:20px\"><div>{{Summary}}</div><div>&nbsp;</div><div><strong>{{HashTags}}</strong></div></div></div><div>&nbsp;</div><div>&nbsp;</div><div>Thank you,</div><div><strong>Home Social Network Team<br></strong></div><p><img style=\"width:100%\" src=\"https://admin.homesocialnetwork.com/assets/images/hsn-sign.png\" alt=\"HSN-email-footer-1\"></p>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: "dom@homesocialnetwork.com",
      BccUsers: null
    },
    {
      _id: "POST_ERROR",
      TemplateName: "Post Error",
      Subject: "{{DataType}} Post to {{Platform}} Error for {{BranchName}}",
      Content: "<div style=\"width: 100%; max-width: 420px;\"><div>Hello,</div><p>An error occurred when trying to Post data to social:</p><p>- Branch: <strong>{{BranchName}}</strong>&nbsp;</p><p>- Post for: <strong>{{DataType}}</strong>&nbsp;</p><p>- Platform: <span style=\"color: #ff0000;\"><strong>{{Platform}}</strong></span></p><p>- PostNumber/Title: <span style=\"color: #ff0000;\"><strong>{{PostData}}</strong></span></p><p>- Time: {{Time}}</p><p>- Reason: {{ErrMsg}}</p>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: null,
      BccUsers: "techsupport@homesocialnetwork.com"
    },
    {
      _id: "POST_REJECT_AI_CHECK",
      TemplateName: "AI Reject Post",
      Subject: "{{BranchName}} - AI Reject {{DataType}} Post {{PostNumber}}",
      Content: "<div style=\"width: 100%; max-width: 420px;\"><div>Hello,</div><p>AI Check just REJECTED a property post.</p><div>- Data Type: {{DataType}}</div><div>- PostNumber/Title: {{PostNumber}}</div><div>- Action Time: {{Time}}</div><div>- Reason: {{Reason}}</div></div>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: null,
      BccUsers: "techsupport@homesocialnetwork.com"
    },
    {
      _id: "PROPERTY_POST_UPDATE",
      TemplateName: "Property Post Updated",
      Subject: "{{BranchName}} - Updated Property Post {{PostNumber}}",
      Content: "<div style=\"width: 100%; max-width: 420px;\"><div>Hello,</div><p><strong>{{BranchName}}</strong> has an update for Post.</p><p><strong>Property PostNumber: {{PostNumber}}</strong></p><p><strong>Data changed: {{FieldChanged}}</strong></p><p>Update time: <em>{{Time}}</em></p>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: null,
      BccUsers: null
    },
    {
      _id: "SCRAPE_ERROR",
      TemplateName: "Scrape Error",
      Subject: "Scrape Error {{Branch}}",
      Content: "<div style=\"width:100%;max-width:420px\"><div>Hello,</div><p>Scrape for&nbsp;<strong>{{Branch}}</strong>&nbsp;  ID: {{Scrape}}  &nbsp;with url {{Url}}</p><p>Reason: {{Error}}</p><div>&nbsp;</div><div>Thanks,</div><div><strong>HomeSocialNetwork Team</strong></div></div>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: null,
      BccUsers: null
    },
    {
      _id: "CONTAINER_DOWN",
      TemplateName: "Container Down Alert",
      Subject: "[HSN Monitor] Container DOWN: {{ContainerName}}",
      Content: "<div style=\"width:100%;max-width:420px\"><div>Hello,</div><p>Container <strong>{{ContainerName}}</strong> (ID: {{ContainerId}}) has gone <strong style=\"color:red\">DOWN</strong>.</p><p>Please check the server immediately.</p><div>&nbsp;</div><div>Thanks,</div><div><strong>HomeSocialNetwork Team</strong></div></div>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: null,
      BccUsers: null
    },
    {
      _id: "CONTAINER_RECOVERED",
      TemplateName: "Container Recovered Alert",
      Subject: "[HSN Monitor] Container RECOVERED: {{ContainerName}}",
      Content: "<div style=\"width:100%;max-width:420px\"><div>Hello,</div><p>Container <strong>{{ContainerName}}</strong> (ID: {{ContainerId}}) has <strong style=\"color:green\">RECOVERED</strong> and is back online.</p><div>&nbsp;</div><div>Thanks,</div><div><strong>HomeSocialNetwork Team</strong></div></div>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: null,
      BccUsers: null
    },
    {
      _id: "SOCIAL_POST",
      TemplateName: "Social Post Alert",
      Subject: "New social media post",
      Content: "<div style=\"width:100%;max-width:420px\"><div>Hello,&nbsp;<strong>{{BranchName}}</strong></div><p class=\"p1\">Your latest social media post has been published on your social accounts.</p>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: "dom@homesocialnetwork.com",
      BccUsers: null
    },
    {
      _id: "SOCIAL_SELF_APPROVE",
      TemplateName: "Sent Email Self_Approve User",
      Subject: "New social media post(s) awaiting your approval",
      Content: "<!DOCTYPE html>\n\n<html lang=\"en\">\n\n<head>\n\n    <meta charset=\"UTF-8\">\n\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n\n    <meta http-equiv=\"X-UA-Compatible\" content=\"IE=edge\">\n\n    <title>Product List Email Template</title>\n\n    <style type=\"text/css\">\n\n        /* Reset styles for email clients */\n\n        body {\n\n            margin: 0;\n\n            padding: 0;\n\n            font-family: Arial, sans-serif;\n\n            font-size: 16px;\n\n            line-height: 1.5;\n\n            color: #333333;\n\n        }\n\n        table {\n\n            border-collapse: collapse;\n\n        }\n\n        img {\n\n            border: 0;\n\n            display: inline-block;\n\n            vertical-align: middle;\n\n            max-width: 100%;\n\n            height: auto;\n\n        }\n\n        a {\n\n            text-decoration: none;\n\n            color: #333333;\n\n        }\n\n\n\n        /* Main container */\n\n        .container {\n\n            width: 100%;\n\n            max-width: 900px;\n\n            margin: 0 auto;\n\n            background-color: #ffffff...(truncated 661 characters)...-bottom: 10px;\n\n        }\n\n        .button {\n\n            display: inline-block;\n\n            padding: 10px 15px;\n\n            margin-right: 10px;\n\n            color: #ffffff !important;\n\n            border-radius: 5px;\n\n            font-size: 14px;\n\n        }\n\n        .button-publish {\n\n            background-color: #28a745;\n\n        }\n\n        .button-unpublish {\n\n            background-color: #ffc107;\n\n        }\n\n        .button-reject {\n\n            background-color: #dc3545;\n\n        }\n\n        .button:last-child {\n\n            margin-right: 0;\n\n        }\n\n\n\n        /* Social links */\n\n        .social-column {\n\n            text-align: left;\n\n        }\n\n        .social-link {\n\n            display: inline-block;\n\n            margin: 10px 0;\n\n            text-align: left;\n\n            font-size: 14px;\n\n            width: calc(50% - 10px); /* Emulate col-md-3 for 4 columns */\n\n            vertical-align: top;\n\n        }\n\n        .social-icon {\n\n            width: 30px;\n\n            height: 30px;\n\n            border-radius: 50%;\n\n            margin-right: 10px;\n\n        }\n\n\n\n        /* Description */\n\n        .description {\n\n            font-size: 14px;\n\n        }\n\n\n\n        /* Responsive design */\n\n        @media only screen and (max-width: 600px) {\n\n            .container {\n\n                width: 100% !important;\n\n            }\n\n            .products td {\n\n                display: block !important;\n\n                width: 100% !important;\n\n                text-align: center !important;\n\n            }\n\n            .image-column img {\n\n                margin: 0 auto;\n\n            }\n\n            .buttons {\n\n                text-align: center;\n\n            }\n\n            .button {\n\n                display: block;\n\n                margin: 10px auto !important;\n\n                max-width: 200px;\n\n            }\n\n            .social-column {\n\n                padding-top: 10px;\n\n            }\n\n            .social-link {\n\n                display: block;\n\n                width: 100% !important;\n\n                text-align: center;\n\n                margin: 10px 0;\n\n            }\n\n        }\n\n    </style>\n\n</head>\n\n<body>\n\n    <table class=\"container\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\">\n\n        <!-- Header -->\n\n        <tr>\n\n            <td class=\"header\">\n\n                <h1 style=\"margin: 0; font-size: 24px;\">Dear Agent,</h1>\n\n                <p style=\"margin: 10px 0 0;\">You have new social media post(s) awaiting your approval.</p>\n\n                <p><span class=\"button button-publish\">Approve</span>  Once approved, the post will be published within 1hr - 24hrs, as we wait for the optimal time to publish</p>\n\n                <p><span class=\"button button-unpublish\">Ignore</span>  Once ignored, the post will be removed from the queue and not published</p>\n\n                <p><span class=\"button button-reject\">Reject</span>  Once rejected, our team will look for the error and re-email it to you for approval.</p>\n\n                <h3>Your post(s) will be published to below social platforms:</h3>\n\n                <div class=\"social-column\">\n\n                    {{#each SocialLinks}}\n\n                    <a href=\"{{this.PageUrl}}\" class=\"social-link\">\n\n                        <img src=\"{{this.IconUrl}}\" alt=\"{{this.PlatformName}}\" class=\"social-icon\"> {{this.PageName}}\n\n                    </a>\n\n                    {{/each}}\n\n                </div>\n\n            </td>\n\n        </tr>\n\n        \n\n        <!-- Product List -->\n\n        <tr>\n\n            <td>\n\n                <table class=\"products\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\">\n\n                    {{#each Posts}}\n\n                    <tr>\n\n                        <td class=\"image-column\">\n\n                            <img src=\"{{this.Image}}\" alt=\"{{BranchName}}\" style=\"max-width: 100%;\">\n\n                        </td>\n\n                        <td class=\"details-column\">\n\n                            <div class=\"buttons\">\n\n                                <a href=\"https://example.com/publish?product=1\" class=\"button button-publish\">Approve</a>\n\n                                <a href=\"https://example.com/unpublish?product=1\" class=\"button button-unpublish\">Ignore</a>\n\n                                <a href=\"https://example.com/reject?product=1\" class=\"button button-reject\">Reject</a>\n\n                            </div>\n\n                            <p class=\"description\">{{this.Description}}</p>\n\n                        </td>\n\n                    </tr>\n\n                    {{/each}}\n\n                </table>\n\n            </td>\n\n        </tr>\n\n    </table>\n\n</body>\n\n</html>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: null,
      BccUsers: null
    },
    {
      _id: "SOLD_STC",
      TemplateName: "Sold STC post",
      Subject: "New social media post",
      Content: "<div style=\"width:100%;max-width:420px\"><div>Hello,</div><p class=\"p1\">Please find your last social media post (image attached) with the text bellow:</p><div style=\"width:100%;max-width:350px;border:1px solid #ddd;padding:20px\"><div>{{Summary}}</div><div>&nbsp;</div><div><strong>{{HashTags}}</strong></div></div></div><div>&nbsp;</div><div>&nbsp;</div><div>Thank you,</div><div><strong>Home Social Network Team<br></strong></div><p><img style=\"width:100%\" src=\"https://admin.homesocialnetwork.com/assets/images/hsn-sign.png\" alt=\"HSN-email-footer-1\"></p>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: "dom@homesocialnetwork.com",
      BccUsers: null
    },
    {
      _id: "TO_LET",
      TemplateName: "To Let post",
      Subject: "New social media post",
      Content: "<div style=\"width:100%;max-width:420px\"><div>Hello,</div><p class=\"p1\">Please find your last social media post (image attached) with the text bellow:</p><div style=\"width:100%;max-width:350px;border:1px solid #ddd;padding:20px\"><div>{{Summary}}</div><div>&nbsp;</div><div><strong>{{HashTags}}</strong></div></div></div><div>&nbsp;</div><div>&nbsp;</div><div>Thank you,</div><div><strong>Home Social Network Team<br></strong></div><p><img style=\"width:100%\" src=\"https://admin.homesocialnetwork.com/assets/images/hsn-sign.png\" alt=\"HSN-email-footer-1\"></p>",
      EmailTypeId: 1,
      IsActive: true,
      SentTypeId: 2,
      CcUsers: "dom@homesocialnetwork.com",
      BccUsers: null
    }
  ];

  // Clear existing templates (optional; comment out if you want to append)
  await templates.deleteMany({});

  // Insert the data
  await templates.insertMany(sampleTemplates);
  logWithTimestamp('Seeded ' + sampleTemplates.length + ' templates');

  resetTemplateCache();
  await client.close();
}

seedTemplates().catch(err => {
  logWithTimestamp('Seeding error:', err);
  process.exit(1);
});