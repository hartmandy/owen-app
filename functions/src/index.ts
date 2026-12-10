import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

interface SubscriptionData {
  userId: string;
  tier: 'household' | 'unlimited';
  isActive: boolean;
  expirationDate: admin.firestore.Timestamp;
  productId: string;
  originalTransactionId?: string;
  receipt: any;
  platform: 'ios' | 'android';
  purchaseDate: admin.firestore.Timestamp;
}

// Validate iOS App Store receipt
export const validateIOSReceipt = functions.https.onCall(async (data: any, context: functions.https.CallableContext) => {
  // Ensure user is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be authenticated');
  }

  const { receiptData, productId } = data;
  
  if (!receiptData || !productId) {
    throw new functions.https.HttpsError('invalid-argument', 'Receipt data and product ID required');
  }

  try {
    // For iOS receipt validation, you would typically:
    // 1. Send receipt to Apple's servers
    // 2. Verify the response
    // 3. Update subscription status in Firestore
    
    // This is a simplified version - in production you'd implement full receipt validation
    const subscriptionData: SubscriptionData = {
      userId: context.auth.uid,
      tier: productId.includes('household') ? 'household' : 'unlimited',
      isActive: true,
      expirationDate: admin.firestore.Timestamp.fromDate(
        new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
      ),
      productId,
      receipt: receiptData,
      platform: 'ios',
      purchaseDate: admin.firestore.Timestamp.now(),
    };

    // Store subscription in Firestore
    await admin.firestore()
      .collection('subscriptions')
      .doc(context.auth.uid)
      .set(subscriptionData, { merge: true });

    return { success: true, subscription: subscriptionData };
  } catch (error) {
    console.error('Receipt validation failed:', error);
    throw new functions.https.HttpsError('internal', 'Receipt validation failed');
  }
});

// Check subscription status
export const checkSubscriptionStatus = functions.https.onCall(async (_data: any, context: functions.https.CallableContext) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be authenticated');
  }

  try {
    const subscriptionDoc = await admin.firestore()
      .collection('subscriptions')
      .doc(context.auth.uid)
      .get();

    if (!subscriptionDoc.exists) {
      return { isActive: false, tier: null };
    }

    const subscription = subscriptionDoc.data() as SubscriptionData;
    const now = new Date();
    const expirationDate = subscription.expirationDate.toDate();
    
    const isActive = subscription.isActive && expirationDate > now;

    return {
      isActive,
      tier: subscription.tier,
      expirationDate: subscription.expirationDate,
      productId: subscription.productId,
    };
  } catch (error) {
    console.error('Failed to check subscription status:', error);
    throw new functions.https.HttpsError('internal', 'Failed to check subscription status');
  }
});

// Webhook to handle subscription renewals/cancellations (for production)
export const handleSubscriptionWebhook = functions.https.onRequest(async (req: functions.https.Request, res: functions.Response) => {
  // This would handle webhooks from Apple App Store Server Notifications
  // and Google Play Developer Notifications for subscription updates
  
  if (req.method !== 'POST') {
    res.status(405).send('Method Not Allowed');
    return;
  }

  try {
    // Validate webhook signature
    // Process notification
    // Update subscription status in Firestore
    
    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook processing failed:', error);
    res.status(500).send('Internal Server Error');
  }
});