/**
 * Service to manage legal document links for the app
 * These URLs should be updated to point to your actual hosted documents
 */

export const LEGAL_LINKS = {
  privacyPolicy: "https://heron.studio/owen/privacy",
  termsOfUse: "https://heron.studio/owen/terms",
  appleStandardEULA:
    "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/",
} as const;

class LegalLinksService {
  /**
   * Get the privacy policy URL
   */
  getPrivacyPolicyUrl(): string {
    return LEGAL_LINKS.privacyPolicy;
  }

  /**
   * Get the terms of use URL
   */
  getTermsOfUseUrl(): string {
    return LEGAL_LINKS.termsOfUse;
  }

  /**
   * Get Apple's standard EULA URL (use if you don't have a custom EULA)
   */
  getAppleStandardEULAUrl(): string {
    return LEGAL_LINKS.appleStandardEULA;
  }

  /**
   * Validate if URLs are configured (not using placeholder values)
   */
  areLinksConfigured(): boolean {
    return (
      !LEGAL_LINKS.privacyPolicy.includes("your-app-domain.com") &&
      !LEGAL_LINKS.termsOfUse.includes("your-app-domain.com")
    );
  }
}

export const legalLinksService = new LegalLinksService();
