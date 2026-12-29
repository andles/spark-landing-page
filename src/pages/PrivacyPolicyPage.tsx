import LegalPageShell, {
  LegalSection,
  LegalSubSection,
  LegalP,
  LegalUl,
  LegalEmail,
  LegalAddress,
} from "../agency/LegalPageShell";

export function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      title="Privacy Policy"
      subtitle="Effective date: 12/28/2026"
    >
      <LegalP>
        This Privacy Policy describes how Spark Inventory, INC ("Spark Inventory", "we", "us", or "our") collects, uses, and shares information when you use the Spark Inventory mobile and web applications (the "App") and related services (together, the "Service"). By using the Service, you agree to the collection and use of information in accordance with this policy.
      </LegalP>

      <LegalSection title="1. Information We Collect">
        <LegalSubSection title="1.1 Information you provide">
          <LegalUl items={[
            <><strong className="text-[#f0f2f5]/80">Account information.</strong> When you sign in, we collect your email address and authentication credentials.</>,
            <><strong className="text-[#f0f2f5]/80">Workspace data.</strong> Inventory items, products, SKUs, locations, sales and order history, purchase orders, supplier information, customer information, packing and fulfillment records, accounting and transaction data, and other operational data that you or your organization enter into, upload to, synchronize with, or otherwise make available to the App.</>,
            <><strong className="text-[#f0f2f5]/80">Support communications.</strong> Messages, screenshots, or attachments you send to our support team.</>,
          ]} />
        </LegalSubSection>

        <LegalSubSection title="1.2 Information collected automatically">
          <LegalUl items={[
            <><strong className="text-[#f0f2f5]/80">Device information.</strong> Device model, operating system version, unique device identifiers, app version, and language settings.</>,
            <><strong className="text-[#f0f2f5]/80">Usage data.</strong> Screens viewed, features used, crash logs, and performance metrics, used to diagnose problems and improve the App.</>,
            <><strong className="text-[#f0f2f5]/80">Log data.</strong> IP address, access times, and request metadata when the App communicates with our servers.</>,
          ]} />
        </LegalSubSection>

        <LegalSubSection title="1.3 Camera and barcode scanning">
          <LegalP>
            The App uses your device's camera <strong className="text-[#f0f2f5]/80">only</strong> to scan barcodes and QR codes for inventory operations. Camera frames are processed on-device in real time and are <strong className="text-[#f0f2f5]/80">not stored, recorded, or transmitted</strong> to our servers or any third party. The decoded barcode value (a short string of text) is sent to our servers only when needed to look up or update inventory.
          </LegalP>
        </LegalSubSection>

        <LegalSubSection title="1.4 Hardware barcode scanners">
          <LegalP>
            If you connect a hardware barcode scanner via Bluetooth or USB, the App receives the decoded text values from that device. We do not access any other Bluetooth or peripheral data.
          </LegalP>
        </LegalSubSection>

        <LegalSubSection title="1.5 Information we do not collect">
          <LegalUl items={[
            "We do not collect your contacts, photos, microphone audio, precise location, or biometric data.",
            "We do not sell personal information for money. Our public website and App use analytics and marketing technologies as described in Section 14. Under US state privacy laws, some advertising cookies may count as sharing personal information for cross-context behavioral advertising; you can opt out as described in Sections 10.1 and 14.5. Shopify protected customer data and authenticated customer workspace data are not provided to these marketing vendors or used for advertising.",
          ]} />
        </LegalSubSection>
      </LegalSection>

      <LegalSection title="2. How We Use Information">
        <LegalP>We use the information we collect to:</LegalP>
        <LegalUl items={[
          "Provide, maintain, operate, secure, troubleshoot, and improve the functionality and performance of the Service;",
          "Authenticate you and secure your account;",
          "Synchronize your workspace data across devices;",
          "Provide AI-assisted features (see Section 5);",
          "Diagnose and fix bugs, crashes, and performance issues;",
          "Communicate with you about service updates, security alerts, and support requests;",
          "Comply with legal obligations and enforce our terms.",
        ]} />

        <LegalSubSection title="2.1 Forecasting, analytics, and recommendations">
          <LegalP>
            We use workspace data, including historical sales, order, inventory, purchasing, product, supplier, and related operational data, to provide demand forecasts, inventory analytics and planning, replenishment and purchasing recommendations, recommended order quantities, draft purchase order generation, alerts, reports, and other Service features for the workspace associated with that data. These features may use automated, statistical, algorithmic, machine-learning, or artificial-intelligence technologies.
          </LegalP>
        </LegalSubSection>
      </LegalSection>

      <LegalSection title="3. How We Share Information">
        <LegalP>We share information only as described below:</LegalP>
        <LegalUl items={[
          <><strong className="text-[#f0f2f5]/80">With your organization.</strong> Data you enter into a workspace is visible to other authorized members of that workspace.</>,
          <><strong className="text-[#f0f2f5]/80">With service providers.</strong> We use trusted third parties to host infrastructure, deliver push notifications and SMS messages, monitor errors, and process AI requests. These providers may only use your data to perform services for us.</>,
          <><strong className="text-[#f0f2f5]/80">With an external assistant you authorize.</strong> When you connect an external AI assistant, we return permitted workspace information to that assistant as described in Section 5.2.</>,
          <><strong className="text-[#f0f2f5]/80">For legal reasons.</strong> We may disclose information if required by law, subpoena, or to protect the rights, property, or safety of our users or others.</>,
          <><strong className="text-[#f0f2f5]/80">In a business transfer.</strong> If we are involved in a merger, acquisition, or asset sale, your information may be transferred as part of that transaction.</>,
        ]} />
        <LegalP>We do <strong className="text-[#f0f2f5]/80">not</strong> sell your personal information.</LegalP>
        <LegalP>
          The categories of sharing above exclude text messaging opt-in data and consent, which are never shared with third parties. Mobile phone numbers are shared only with our SMS delivery provider, as described in Section 7.
        </LegalP>
      </LegalSection>

      <LegalSection title="4. Shopify Integration">
        <LegalP>
          When a merchant installs or connects Spark Inventory through Shopify, we receive the merchant's shop domain and shop profile information, including shop name, account email, owner name, country, time zone, and currency. Depending on the features the merchant enables, we also receive product and variant information, SKUs, barcodes, prices, images, metafields, costs, locations, inventory quantities, customer names and contact information, order details, shipping addresses, fulfillment information, and refund or cancellation information.
        </LegalP>
        <LegalP>
          We use Shopify data only to provision and secure the merchant's Spark account; import and synchronize products, inventory, customers, and orders; manage inventory and fulfillment workflows; provide support; and comply with legal and privacy obligations. We do not sell Shopify protected customer data, share it with advertising providers, or use it for unrelated marketing.
        </LegalP>
        <LegalP>
          For Shopify merchant and customer data processed on a merchant's behalf, Spark Inventory acts as a service provider or data processor. Spark Inventory may act as a data controller for information used to administer Spark accounts, provide support, secure the service, meet legal obligations, and maintain compliance records.
        </LegalP>

        <LegalSubSection title="Retention and deletion">
          <LegalP>
            Processed Shopify webhook payload content is normally removed within 7 days, and completed webhook records are removed within 30 days. Failed or pending webhook records may be retained for up to 90 days so they can be retried and investigated.
          </LegalP>
          <LegalP>
            When Shopify sends a customer deletion request, we delete the customer's Shopify linkage, remove linked contact and address records, erase stored export snapshots, and anonymize identity fields in business records that must be retained. When Shopify sends a shop deletion request following uninstall, we delete stored Shopify credentials, raw Shopify payloads, location mappings, and Shopify linkage records.
          </LegalP>
          <LegalP>
            If a merchant independently activates and uses Spark Inventory outside Shopify, we may retain non-personal operational or accounting records as necessary to provide the merchant's Spark service, meet legal obligations, or preserve legitimate business records. Personal identity, contact, and address information associated with deleted Shopify data is removed or anonymized. Accounts created through the Shopify App Store that were never activated or used are anonymized.
          </LegalP>
          <LegalP>
            We retain pseudonymous deletion receipts for up to seven years for compliance auditing. These receipts contain identifiers such as a hashed shop reference and timestamps, but not the shop domain or raw Shopify payload.
          </LegalP>
        </LegalSubSection>

        <LegalSubSection title="Security">
          <LegalP>
            Shopify data is encrypted in transit and at rest, including application-level protection of Shopify access and refresh tokens. Access is restricted to authorized personnel and subject to logging and access controls.
          </LegalP>
        </LegalSubSection>

        <LegalSubSection title="Disconnection and contact">
          <LegalP>
            Merchants can disconnect Shopify from Spark Inventory or request deletion by contacting <LegalEmail email="support@sparkinventory.com" />. Customers whose information originated from a Shopify merchant can also exercise their privacy rights by contacting that merchant.
          </LegalP>
        </LegalSubSection>
      </LegalSection>

      <LegalSection title="5. AI Features">
        <LegalSubSection title="5.1 Spark's own AI features">
          <LegalP>
            The App includes an AI chat assistant and other features that use AI models, such as checking order emails, reading supplier documents, matching the columns of files you import, explaining alerts, and helping you write automation rules. When one of these features runs, your messages or files and the workspace information it needs are sent to one of our AI processing providers, OpenAI or Anthropic. We do not use your data to train third-party foundation models. You can avoid the in-app assistant by not opening the chat tab.
          </LegalP>
          <LegalP>
            <strong className="text-[#f0f2f5]/80">What we mask first.</strong> By default, Spark masks personal details it recognizes before sending text to these providers: email addresses, phone numbers, and the tax numbers and street addresses held in your records. In files you import, it also masks the columns it recognizes as customer or supplier details. This masking is automatic and does not catch everything, and it does not cover the contents of documents and attachments, such as a supplier's PDF, or every short text message exchange.
          </LegalP>
          <LegalP>
            <strong className="text-[#f0f2f5]/80">What we do not mask.</strong> Names of customers, suppliers, and contacts in your messages, emails, and records are sent as written, along with business information such as products, order numbers, quantities, prices, and dates. If your workspace has imported Amazon orders, Spark also replaces the customer and supplier names it has on record with placeholders. You can turn masking on or off in the App's AI data privacy settings; it always stays on for workspaces that have imported Amazon orders.
          </LegalP>
        </LegalSubSection>
        <LegalSubSection title="5.2 External assistants you connect">
          <LegalP>
            You may choose to connect an external AI assistant, such as ChatGPT or Claude, to your Spark workspace. Within the access you authorize, the assistant can request information and supported actions through Spark's connector. Depending on the tools used and enabled features, returned information can include products and SKUs, warehouse stock, demand and replenishment information, customer and supplier business records, purchase and sales orders, and workspace setup or integration status. Business records may include personal information, such as contact names, contact details, and addresses, as well as tax identifiers or supplier payment details when returned by the requested tool.
          </LegalP>
          <LegalP>
            Read-only connections can retrieve permitted information. Connections with write access can also perform supported changes within Spark's authorization rules. Some workflows separate preview from commitment. A connection does not authorize access to another customer's workspace.
          </LegalP>
          <LegalP>
            Information returned to an external assistant is processed by that assistant's provider under its applicable terms and your account's privacy settings. The statement about Spark's use of data for model training in Section 5.1 does not describe an external provider's independent practices. Spark's handling of workspace and account data remains subject to this Privacy Policy, including its retention and deletion provisions.
          </LegalP>
          <LegalP>
            You can revoke Spark-side access in Spark's AI Assistants settings and remove the connection in the assistant. Revoking access does not necessarily delete information already included in an assistant conversation; use that provider's conversation and data controls for those copies. For access or privacy requests, contact <LegalEmail email="support@sparkinventory.com" />. Complete sign-in and verification in Spark's browser pages, and do not send passwords or verification codes in chat.
          </LegalP>
        </LegalSubSection>
      </LegalSection>

      <LegalSection title="6. Email Integrations and Google User Data">
        <LegalP>
          Spark Inventory can turn emails from your customers and suppliers into order updates. You choose whether to connect a mailbox and how Spark receives your mail. This section describes each option and how we handle the data, including data we receive through Google's APIs.
        </LegalP>

        <LegalSubSection title="6.1 Email forwarding">
          <LegalP>
            If you set up a forwarding rule in your email provider, copies of the messages you forward are delivered to a Spark address through our email delivery provider (Mailgun). Spark then checks each message as described in section 6.4. Spark only sees the messages your forwarding rule sends to it.
          </LegalP>
        </LegalSubSection>

        <LegalSubSection title="6.2 Sending email from your Gmail account">
          <LegalP>
            <strong className="text-[#f0f2f5]/80">What we access.</strong> When you connect a Gmail account, we request the gmail.send scope (shown on Google's consent screen as "Send email on your behalf"), plus your email address so we know which account you connected. This scope lets Spark send email; it does not let Spark read your mail.
          </LegalP>
          <LegalP>
            <strong className="text-[#f0f2f5]/80">How we use it.</strong> We send a message through Gmail only when you click "Send" or "Approve" on a reply or follow-up you have reviewed in Spark Inventory. We do not send autonomous, bulk, or marketing email through this integration. For each message sent, we keep Gmail's message and thread identifiers as an audit record.
          </LegalP>
        </LegalSubSection>

        <LegalSubSection title="6.3 Order capture from your Gmail inbox (optional)">
          <LegalP>
            <strong className="text-[#f0f2f5]/80">What we access.</strong> If you turn on "Order capture from your inbox" for a connected Gmail account, we also request the gmail.readonly scope (shown on Google's consent screen as "View your email messages and settings"). We request it only when you turn this feature on, never when you first connect Gmail. The scope is read only: Spark never sends, changes, labels, moves, or deletes messages with it.
          </LegalP>
          <LegalP>
            <strong className="text-[#f0f2f5]/80">How we use it.</strong> While the feature is on, Spark checks your Gmail inbox for new messages every few minutes. It reads each new message's sender and subject first. Only messages that look like they are about sales orders, purchase orders, invoices, quotes, or shipments are opened and checked as described in section 6.4. When a message is about an order, Spark creates or updates that order in your workspace and notifies you of anything you need to act on. When you first turn the feature on, Spark also checks messages from the previous 14 days so that orders already in your inbox are picked up. Spark does not read your sent mail, drafts, spam, or trash.
          </LegalP>
          <LegalP>
            <strong className="text-[#f0f2f5]/80">What we store.</strong> For messages Spark identifies as related to an order, we store the message content with that order so you can see where each change came from, for up to 90 days as described in section 6.5. For all other messages, we keep only an internal message identifier and the date received, so the same message is not processed twice; we do not keep their sender, subject, or content.
          </LegalP>
          <LegalP>
            <strong className="text-[#f0f2f5]/80">Turning it off.</strong> You can turn the feature off at any time on the Email accounts page. Spark stops reading your inbox immediately.
          </LegalP>
        </LegalSubSection>

        <LegalSubSection title="6.4 How Spark checks a message">
          <LegalP>
            To decide whether a message is about an order and to extract the order details (such as items, quantities, prices, and dates), Spark sends the message's sender, subject, and text to our AI processing provider, OpenAI. By default, Spark first masks the email addresses and phone numbers it recognizes, as described in Section 5.1; names are sent as written unless your workspace has imported Amazon orders. OpenAI processes this content under API terms that prohibit using it to train its models. OpenAI may keep API data for a limited period (up to 30 days) to monitor for abuse before deleting it. Spark may also draft a reply for you to review; a draft is never sent until you approve it.
          </LegalP>
          <LegalP>
            When an email from a supplier is about a purchase order, Spark may also read PDFs attached to it, such as an invoice or a packing slip. To do that, it sends the PDF to OpenAI as it is, without masking, and deletes the uploaded file from OpenAI after reading it. Spark may save the PDF with the purchase order it belongs to, where it is part of your workspace data and is kept as described in Section 8.
          </LegalP>
        </LegalSubSection>

        <LegalSubSection title="6.5 Security, retention, and deletion">
          <LegalP>
            OAuth tokens and stored email content are encrypted in transit and at rest. You can disconnect a mailbox at any time from the Email accounts page (Profile → Email accounts). When you disconnect a Gmail account, we revoke Spark Inventory's access with Google and delete the stored tokens immediately, and inbox sync stops. You can also revoke access from your Google Account at{" "}
            <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 transition-colors">
              myaccount.google.com/permissions
            </a>
            .
          </LegalP>
          <LegalP>
            Stored email content (sender, recipients, subject, and message text) is removed automatically 90 days after the message was received, whether or not the mailbox is still connected. After that, we keep only the message's internal identifier, the date it was received, how Spark classified it, and its link to the related order, customer, or supplier. Orders and notes you create or approve are part of your workspace data and are kept as described in Section 8. To have stored email content deleted sooner, contact <LegalEmail email="support@sparkinventory.com" />.
          </LegalP>
        </LegalSubSection>

        <LegalSubSection title="6.6 Limited Use of Google user data">
          <LegalP>
            Spark Inventory's use and transfer of information received from Google APIs will adhere to the{" "}
            <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 transition-colors">
              Google API Services User Data Policy
            </a>
            , including the Limited Use requirements. The use of information received from Google Workspace APIs will also adhere to the{" "}
            <a href="https://developers.google.com/workspace/workspace-api-user-data-developer-policy" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 transition-colors">
              Google Workspace API User Data and Developer Policy
            </a>
            .
          </LegalP>
          <LegalUl items={[
            <>We use Google user data only to provide and improve the user-facing email features described in this section.</>,
            <>We do not sell Google user data, and we do not transfer it to advertising platforms, data brokers, or information resellers.</>,
            <>We do not use Google user data for advertising, including retargeting, personalized, or interest-based advertising.</>,
            <>We do not use Google user data to determine credit-worthiness or for lending purposes.</>,
            <>We do not use Google user data to develop, train, or improve generalized artificial intelligence or machine learning models.</>,
            <>We transfer Google user data to third parties only as needed to provide these features (our AI processing provider, OpenAI, as described in section 6.4), to comply with law, or as part of a merger or acquisition with your prior consent.</>,
            <>No one at Spark Inventory reads your Google user data unless you give us explicit permission to view specific messages (for example, for support), it is necessary for security purposes such as investigating abuse, it is required to comply with applicable law, or the data has been aggregated and anonymized for internal operations.</>,
          ]} />
        </LegalSubSection>
      </LegalSection>

      <LegalSection title="7. SMS / MMS Text Message Communications">
        <LegalP>
          This section describes how we collect, use, and protect the information you provide when you opt in to either of our SMS programs: Spark Inventory Notifications (one-way operational alerts) and Text with Sparki (a two-way AI assistant for account owners and admins).
        </LegalP>

        <LegalSubSection title="What we collect when you opt in to SMS">
          <LegalP>
            When you enable SMS notifications or turn on Text with Sparki from your Spark Inventory account settings, we collect and store:
          </LegalP>
          <LegalUl items={[
            "The mobile phone number you provide",
            "The date and time you opted in",
            "The IP address and user-agent string of the device used to opt in",
            "The exact version identifier of the consent statement you agreed to",
            "Your per-notification-type preferences (which message categories you've enabled or disabled)",
          ]} />
          <LegalP>
            We also retain a per-message delivery log (timestamp, carrier-reported status, and provider message identifier) so that we can troubleshoot delivery problems and honor opt-out requests reliably.
          </LegalP>
          <LegalP>
            If you use Text with Sparki, we also store the texts you send to Sparki's number and Spark's replies, including any image Sparki sends you, as part of your assistant conversation history.
          </LegalP>
          <LegalP>
            If you sign up for Spark by text, we store the texts you exchange with Sparki during sign-up and the answers you give (your name, your business's name and location, and your email) and use them to create your account. Sparki's replies are written with the help of an AI service provider, which receives the text you send with any email address removed. The same rules on sharing mobile numbers apply.
          </LegalP>
        </LegalSubSection>

        <LegalSubSection title="How we use this information">
          <LegalP>
            Mobile phone numbers collected through SMS opt-in are used solely to deliver the program you enrolled in: the operational notifications you have subscribed to (inventory alerts, order updates, and similar operational events in your Spark account) or, for Text with Sparki, alerts, summaries, and replies to the texts you send; and to support opt-out (STOP) and help (HELP) requests. The text of messages you send to Spark is processed by our AI processing provider to generate a reply, as described in Section 5; your mobile phone number is not used for that purpose. We do not use SMS opt-in data for marketing or promotional outreach. We do not send marketing SMS.
          </LegalP>
        </LegalSubSection>

        <LegalSubSection title="How we protect and share this information">
          <LegalP>
            We do not sell or share your SMS opt-in data or personal information with third parties for marketing purposes. No mobile information will be sold or shared with third parties for promotional or marketing purposes. Text messaging opt-in data and consent will not be shared with any third parties. We do not rent, sell, or otherwise make available any mobile phone numbers, opt-in records, or related data to third parties for advertising or marketing. The sharing described elsewhere in this Privacy Policy, including in Section 14, excludes mobile phone numbers, text messaging opt-in data, and consent.
          </LegalP>
          <LegalP>
            We share mobile phone numbers only with the SMS service provider that delivers the messages on our behalf (currently Twilio), strictly for the purpose of sending the message and receiving delivery status confirmations. For a picture message (MMS), Twilio also fetches the image from a private, expiring link on our servers in order to deliver it. Our SMS service provider is bound by their own contractual confidentiality and data-handling obligations.
          </LegalP>
        </LegalSubSection>

        <LegalSubSection title="How to revoke consent">
          <LegalP>You can revoke your consent to receive SMS at any time by either:</LegalP>
          <LegalUl items={[
            <>Replying <strong className="text-[#f0f2f5]/80">STOP</strong> to any Spark Inventory text message: your opt-out is recorded immediately, and you will not receive further messages.</>,
            <>Visiting <strong className="text-[#f0f2f5]/80">Profile → SMS</strong> inside your Spark Inventory account and turning off the program (Text with Sparki, or each kind of pickup order text).</>,
          ]} />
          <LegalP>
            You can also leave Text with Sparki on its own from <strong className="text-[#f0f2f5]/80">Profile → SMS</strong>.
          </LegalP>
          <LegalP>
            Replying <strong className="text-[#f0f2f5]/80">HELP</strong> to any Spark Inventory text message will return a brief description of the program and our support contact (<LegalEmail email="support@sparkinventory.com" />).
          </LegalP>
          <LegalP>
            For full details about the SMS programs, including the verbatim consent statements, frequency expectations, and sample message content, see{" "}
            <a href="https://app.sparkinventory.com/sms-program" className="text-cyan-400 hover:text-cyan-300 transition-colors">
              app.sparkinventory.com/sms-program
            </a>{" "}
            and{" "}
            <a href="https://sparkinventory.com/sms-program" className="text-cyan-400 hover:text-cyan-300 transition-colors">
              sparkinventory.com/sms-program
            </a>.
          </LegalP>
        </LegalSubSection>
      </LegalSection>

      <LegalSection title="8. Data Retention">
        <LegalP>
          We retain your account and workspace data for as long as your account is active. If you or your organization delete your account, we delete associated data within 30 days, except where we are required to retain it for legal, tax, or audit purposes.
        </LegalP>
        <LegalP>
          Email content received through forwarding or Gmail inbox sync is removed 90 days after it was received, as described in Section 6.5. Shopify-sourced information is retained and deleted according to the Shopify Integration section above. Certain non-personal business records and pseudonymous compliance receipts may be retained for the periods described there.
        </LegalP>
      </LegalSection>

      <LegalSection title="9. Data Security">
        <LegalP>
          We use industry-standard measures to protect your information, including encryption in transit (TLS) and at rest, role-based access controls, and audit logging. No system is perfectly secure; if we become aware of a breach affecting your data, we will notify you in accordance with applicable law.
        </LegalP>
      </LegalSection>

      <LegalSection title="10. Your Rights">
        <LegalP>Depending on where you live, you may have rights to:</LegalP>
        <LegalUl items={[
          "Access the personal data we hold about you;",
          "Correct or update inaccurate data;",
          "Delete your data;",
          "Object to or restrict certain processing;",
          "Receive a copy of your data in a portable format;",
          "Withdraw consent (where processing is based on consent);",
          "Lodge a complaint with a supervisory authority.",
        ]} />
        <LegalP>
          To exercise any of these rights, contact us at <LegalEmail email="support@sparkinventory.com" />. We will respond within the time required by applicable law.
        </LegalP>

        <LegalSubSection title="10.1 California residents (CCPA/CPRA)">
          <LegalP>
            California residents have additional rights under the California Consumer Privacy Act, including the right to know what personal information we collect, the right to opt out of the sale or sharing of personal information, and the right not to be discriminated against for exercising these rights. We do not sell personal information for money. The Google Ads and LinkedIn advertising cookies described in Section 14.3 may count as sharing personal information for cross-context behavioral advertising. You can opt out with the "Your Privacy Choices" link, marked with the opt-out icon, in the website footer or on your Profile page in the App, and we treat a Global Privacy Control signal from your browser as a valid opt-out. Residents of other US states with similar privacy laws have the same choices.
          </LegalP>
        </LegalSubSection>

        <LegalSubSection title="10.2 European Economic Area, UK, and Switzerland (GDPR)">
          <LegalP>
            If you are in the EEA, UK, or Switzerland, our legal bases for processing are: performance of a contract (providing the Service), legitimate interests (improving and securing the Service), and consent (where applicable). Data may be transferred to and processed in countries outside your jurisdiction; where required, we use Standard Contractual Clauses or equivalent safeguards.
          </LegalP>
        </LegalSubSection>
      </LegalSection>

      <LegalSection title="11. Children">
        <LegalP>
          The Service is not directed to children under 13 (or 16 in the EEA). We do not knowingly collect personal information from children. If you believe a child has provided us with personal information, contact <LegalEmail email="support@sparkinventory.com" /> and we will delete it.
        </LegalP>
      </LegalSection>

      <LegalSection title="12. International Users">
        <LegalP>
          The Service is operated from the State of New York. If you access the Service from outside the United States, your information may be transferred to, stored, and processed in the United States or other countries.
        </LegalP>
      </LegalSection>

      <LegalSection title="13. Changes to This Policy">
        <LegalP>
          We may update this Privacy Policy from time to time. We will post the new policy here and update the "Effective date" at the top. Material changes will be communicated via email or in-app notice.
        </LegalP>
      </LegalSection>

      <LegalSection title="14. Cookies, Local Storage, Analytics and Marketing">
        <LegalP>
          Cookies are small files a website stores in your browser. Local storage and session storage are similar browser features that keep information on your device; session storage is cleared when you close the tab. This section lists what our public website (sparkinventory.com) and our web application (app.sparkinventory.com) store in your browser and which third parties can set cookies through them. CookieYes shows a cookie banner on both sites, and the kind of banner depends on where you are. In Europe, including the European Economic Area, the United Kingdom and Switzerland, the banner asks for your consent: optional analytics and advertising cookies are not set until you accept them. Everywhere else, including the United States, the banner is a notice: optional analytics and advertising cookies, and session replay, are on unless you opt out. You can change your choice at any time.
        </LegalP>

        <LegalSubSection title="14.1 Strictly necessary storage">
          <LegalP>These are needed for the website and App to work, so they are not controlled by the consent banner:</LegalP>
          <LegalUl items={[
            <><strong className="text-[#f0f2f5]/80">Your consent choice.</strong> CookieYes stores your cookie choices in a cookie named cookieyes-consent so we can respect them on both sites.</>,
            <><strong className="text-[#f0f2f5]/80">Signing in.</strong> The App does not use cookies to keep you signed in. When you sign in, the App keeps your sign-in token and basic account and workspace details (such as your name, email address, and the workspace you selected) in your browser's local storage. They are removed when you sign out.</>,
            <><strong className="text-[#f0f2f5]/80">Your settings.</strong> The App keeps display preferences in local storage, such as whether the sidebar or assistant panel is open, list views and sorting, and tips you have dismissed. It uses session storage for short-lived steps, such as returning you to the page you were on after you sign in. Our website uses session storage to record a booked demo only once per visit and to keep campaign parameters (such as utm_source) while you move between pages.</>,
            <><strong className="text-[#f0f2f5]/80">Payments.</strong> When you add a payment method, the card form is provided by our payment processor and may set its own cookies for security and fraud prevention.</>,
          ]} />
        </LegalSubSection>

        <LegalSubSection title="14.2 Analytics">
          <LegalP>
            We use PostHog on our public website and web application to understand usage and diagnose problems. When analytics cookies are allowed (you accepted them, or you are outside Europe and have not opted out), PostHog stores an analytics identifier and first-visit campaign details (such as the ad campaign or referring website that brought you to us) in a cookie shared by sparkinventory.com and app.sparkinventory.com and in local storage, and we can connect usage to your Spark account and workspace identifiers. When analytics cookies are allowed, we also record how you interact with selected pages (session replay), unless you see the opt-out notice and your browser sends a Global Privacy Control signal. On our public website, replay shows the page text but masks everything you type and most element attributes, and does not record embedded content, video, pop-up windows (including the scheduling window), or the booking and meeting confirmation pages. In the App, replay covers only operational pages (such as inventory, orders, purchasing, manufacturing, reports and onboarding) and shows the text and values on them, including what you type, so we can see how the product is used. Passwords, card details, one-time codes, AI assistant conversations, content we mark as private, embedded content and file uploads are masked or not recorded, and links are recorded without their query strings. Sign-in, account, billing, credential and integration settings pages are never recorded. Replay console logs and network payloads are not collected.
          </LegalP>
          <LegalP>
            Until you make a choice in a banner that asks for your consent, and if you reject or opt out of optional analytics cookies, we use cookieless usage measurement without account or workspace identifiers or session replay. PostHog processes the request IP address and user agent to calculate a hash with a daily changing salt, rather than storing an analytics identifier in your browser. These measurements can include campaign details from the page address, such as UTM tags or a Google Ads click ID.
          </LegalP>
          <LegalP>
            When analytics cookies are allowed on our public website, we also load PHAS3, an attribution service that measures which marketing channels lead to visits, sign-ups, and booked demos. It does not load if you reject or opt out of analytics cookies, or if your browser sends a Global Privacy Control signal.
          </LegalP>
        </LegalSubSection>

        <LegalSubSection title="14.3 Advertising">
          <LegalUl items={[
            <><strong className="text-[#f0f2f5]/80">Google Ads.</strong> Our website and App include the Google tag to measure when an ad click leads to a sign-up or booked demo. We use Google Consent Mode, so Google's advertising storage stays denied unless advertising cookies are allowed (you accepted them, or you are outside Europe and have not opted out), and its analytics storage stays denied unless analytics cookies are allowed. Google does not set advertising cookies before then, but may receive cookieless signals (such as the page, the time, and whether consent was given) that do not use advertising cookies. If your browser sends a Global Privacy Control signal, the Google tag does not load.</>,
            <><strong className="text-[#f0f2f5]/80">LinkedIn Insight Tag.</strong> On our website and App, the LinkedIn Insight Tag loads only when advertising cookies are allowed and your browser does not send a Global Privacy Control signal. It lets us measure the results of our LinkedIn advertising and may set LinkedIn cookies.</>,
          ]} />
        </LegalSubSection>

        <LegalSubSection title="14.4 Features provided by other companies">
          <LegalUl items={[
            <><strong className="text-[#f0f2f5]/80">Scheduling.</strong> When you choose to book a call, our website loads Calendly's scheduling window. Calendly may set its own cookies under its privacy policy.</>,
            <><strong className="text-[#f0f2f5]/80">Product updates.</strong> Inside the App, the "What's new" panel is provided by Headway and may use cookies or local storage to remember which updates you have already seen.</>,
          ]} />
        </LegalSubSection>

        <LegalSubSection title="14.5 Your choices">
          <LegalP>
            You can change your choice at any time using Privacy preferences in the website footer or on your Profile page in the App. Outside Europe this link reads "Your Privacy Choices", shows the opt-out icon, and opens the opt-out choices. Advertising cookies are a separate preference from analytics cookies. We honor Global Privacy Control: when your browser sends it, advertising tags and PHAS3 do not load, whatever your banner choice, and visitors who see the opt-out notice are not recorded by session replay. You can also delete cookies and site data in your browser settings; clearing the App's local storage signs you out.
          </LegalP>
          <LegalP>
            These website marketing technologies are not applied to Shopify protected customer data, data stored inside authenticated Spark Inventory workspaces, Google user data, or mobile phone numbers and SMS opt-in data. No mobile information is shared with these partners or vendors.
          </LegalP>
        </LegalSubSection>
      </LegalSection>

      <LegalSection title="15. Contact Us">
        <LegalP>If you have questions about this Privacy Policy or our data practices, contact us at:</LegalP>
        <LegalAddress />
      </LegalSection>
    </LegalPageShell>
  );
}
