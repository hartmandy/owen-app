// Script to add expired subscription to existing demo account
// Run with: node scripts/updateDemoSubscription.js

const admin = require("firebase-admin");

// Initialize Firebase Admin SDK
// You'll need to download your service account key from Firebase Console
// Project Settings > Service Accounts > Generate New Private Key
const serviceAccount = require("./path-to-your-service-account-key.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

async function updateDemoAccount() {
  try {
    // Find user by email
    const usersRef = db.collection("users");
    const snapshot = await usersRef
      .where("email", "==", "pawprofileapp@gmail.com")
      .get();

    if (snapshot.empty) {
      return;
    }

    // Get the user document
    const userDoc = snapshot.docs[0];
    const userId = userDoc.id;

    // Create expired subscription data
    const expiredDate = new Date("2024-01-01"); // Expired date
    const purchaseDate = new Date("2023-12-01"); // Purchase date (1 month before expiry)

    const subscriptionData = {
      subscription: {
        tier: "household",
        isActive: false,
        expirationDate: expiredDate,
        productId: "com.pawprofile.household.monthly",
        originalTransactionId: "demo_expired_001",
        purchaseDate: purchaseDate,
        autoRenew: false,
      },
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // Update the user document
    await db.collection("users").doc(userId).update(subscriptionData);
  } catch (error) {
    console.error("Error:", error);
  }

  process.exit();
}

updateDemoAccount();
