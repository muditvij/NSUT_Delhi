// Firebase initialization
let auth, db;

function initializeFirebase() {
    try {
        firebase.initializeApp(CONFIG.FIREBASE_CONFIG);
        console.log("🔥 Firebase Connected");
        
        auth = firebase.auth();
        db = firebase.firestore();
        
        return { auth, db };
    } catch (error) {
        console.error("Firebase initialization error:", error);
        return null;
    }
}

// Initialize Firebase immediately
const firebaseApp = initializeFirebase();

// Export Firebase instances
window.firebase = {
    auth: firebaseApp?.auth,
    db: firebaseApp?.db
};