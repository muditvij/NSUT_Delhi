// Authentication functions
async function handleAuth(email, password, mode) {
    try {
        if (mode === 'login') {
            const userCredential = await firebase.auth.signInWithEmailAndPassword(email, password);
            showToast('Welcome back!', 'success');
            return userCredential;
        } else {
            const userCredential = await firebase.auth.createUserWithEmailAndPassword(email, password);
            showToast('Account created successfully!', 'success');
            return userCredential;
        }
    } catch (error) {
        console.error('Auth error:', error);
        let errorMessage = error.message;
        if (error.code === 'auth/user-not-found') {
            errorMessage = 'No account found with this email. Please sign up.';
        } else if (error.code === 'auth/wrong-password') {
            errorMessage = 'Incorrect password. Please try again.';
        } else if (error.code === 'auth/email-already-in-use') {
            errorMessage = 'Email already in use. Please login.';
        }
        showToast(errorMessage, 'error');
        throw error;
    }
}

async function handleLogout() {
    try {
        await firebase.auth.signOut();
        setState({ user: null, view: 'dashboard' });
        showToast('Logged out successfully', 'info');
    } catch (error) {
        showToast('Logout failed', 'error');
    }
}

// Auth state listener
firebase.auth.onAuthStateChanged(async (user) => {
    if (user) {
        const isAdmin = CONFIG.ADMIN_EMAILS.includes(user.email);
        setState({
            user: {
                uid: user.uid,
                email: user.email,
                isAdmin,
                displayName: user.email ? user.email.split('@')[0] : 'User'
            }
        });

        // Load complaints for user
        await loadComplaints();
    } else {
        setState({ user: null });
    }
});

// Global handlers
window.handleAuthFormSubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    try {
        await handleAuth(email, password, state.authMode);
        setState({ view: 'dashboard' });
    } catch (error) {
        // Error already handled in handleAuth
    }
};