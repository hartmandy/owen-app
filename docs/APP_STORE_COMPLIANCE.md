# App Store Compliance for Owen

This document outlines the required steps to comply with App Store Guidelines 3.1.2 for auto-renewable subscriptions.

## ✅ Completed Code Changes

### 1. PaywallModal Updates

- ✅ Added subscription title (matches in-app purchase product name)
- ✅ Added length of subscription ("Monthly auto-renewable subscription")
- ✅ Added price of subscription (displayed with "/month")
- ✅ Added functional links to Privacy Policy and Terms of Use
- ✅ Added subscription terms section with auto-renewal information
- ✅ All text is internationalized and supports multiple languages

### 2. Legal Documents Created

- ✅ Privacy Policy template (`docs/PRIVACY_POLICY_TEMPLATE.md`)
- ✅ Terms of Use template (`docs/TERMS_OF_USE_TEMPLATE.md`)

### 3. Legal Links Service

- ✅ Created `legalLinksService.ts` to manage document URLs
- ✅ Functional link opening with error handling

## 🚨 Required Actions Before App Store Submission

### 1. Host Legal Documents

1. **Customize the templates** in `docs/` folder with your actual business information
2. **Host the documents** on your website (e.g., `https://yourapp.com/privacy-policy`)
3. **Update URLs** in `src/services/legalLinksService.ts`:
   ```typescript
   export const LEGAL_LINKS = {
     privacyPolicy: "https://yourapp.com/privacy-policy",
     termsOfUse: "https://yourapp.com/terms-of-use",
   };
   ```

### 2. App Store Connect Configuration

1. **Go to App Store Connect** → Your App → App Information
2. **Privacy Policy URL**: Add your hosted privacy policy URL
3. **App Description**: Add a link to Terms of Use, or use the EULA field
4. **Alternative**: Use Apple's Standard EULA if you don't have a custom one

### 3. App Description Text (Required)

Add this to your App Store description:

```
SUBSCRIPTION TERMS
• Monthly auto-renewable subscriptions available
• Subscription automatically renews unless cancelled 24-hours before renewal
• Payment charged to Apple ID account upon purchase confirmation
• Manage subscriptions in Apple ID Account Settings
• Terms of Use: [YOUR-TERMS-URL]
```

### 4. In-App Purchase Configuration

Ensure your in-app purchase products in App Store Connect match:

- **Household Plan**: `001` (iOS) / `household_monthly` (Android) - $0.99/month
- **Unlimited Plan**: `002` (iOS) / `unlimited_monthly` (Android) - $4.99/month

## 📝 App Store Connect Fields

### Required Information to Fill:

**App Information Section:**

- ✅ Privacy Policy URL: `[YOUR-PRIVACY-POLICY-URL]`
- ✅ App Description: Include Terms of Use link

**In-App Purchases Section:**

- ✅ Product names match subscription titles in app
- ✅ Descriptions include duration and auto-renewal information
- ✅ Prices match what's displayed in app

## 🔍 Compliance Checklist

Before submitting to App Store Review:

- [ ] Privacy Policy is hosted and accessible
- [ ] Terms of Use is hosted and accessible
- [ ] URLs in `legalLinksService.ts` are updated
- [ ] App Store Connect Privacy Policy field is filled
- [ ] App Description includes Terms of Use link
- [ ] In-app purchase products are configured correctly
- [ ] Test that links work on device
- [ ] All subscription information is displayed in PaywallModal

## 📞 Legal Consultation

**⚠️ Important**: The provided templates are starting points. Consider consulting with a lawyer to ensure your Privacy Policy and Terms of Use comply with:

- GDPR (Europe)
- CCPA (California)
- COPPA (Children's privacy)
- Other applicable privacy laws

## 🧪 Testing

Before submission, test:

1. Open PaywallModal and verify all information displays correctly
2. Tap Privacy Policy link - should open your hosted document
3. Tap Terms of Use link - should open your hosted document
4. Verify subscription purchase flow works
5. Test on multiple languages if supported
