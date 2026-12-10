import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

export async function setupDemoAccountWithExpiredSubscription() {
  try {
    // Make sure we're logged in as the demo account
    const currentUser = auth().currentUser;
    if (!currentUser || currentUser.email !== 'pawprofileapp@gmail.com') {
      throw new Error('Please log in with the demo account first');
    }

    const userId = currentUser.uid;
    
    // Create expired subscription data
    const expiredDate = new Date('2024-01-01'); // Expired date
    const purchaseDate = new Date('2023-12-01'); // Purchase date

    const subscriptionData = {
      subscription: {
        tier: 'household',
        isActive: false,
        expirationDate: expiredDate,
        productId: '001',
        originalTransactionId: 'demo_expired_001',
        purchaseDate: purchaseDate,
        autoRenew: false
      },
      updatedAt: new Date()
    };

    // Update the user document
    await firestore().collection('users').doc(userId).update(subscriptionData);
    
    alert('Demo account setup complete! The account now has an expired Household subscription.');
    
  } catch (error: any) {
    console.error('Error setting up demo account:', error);
    alert('Error: ' + error.message);
  }
}