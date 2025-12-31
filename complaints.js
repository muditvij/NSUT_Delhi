// Complaint functions
async function submitComplaint(complaintData) {
    if (!state.user) {
        showToast('Please login to submit complaint', 'error');
        return;
    }

    try {
        const complaint = {
            ...complaintData,
            userId: state.user.uid,
            userEmail: state.user.email,
            userName: state.user.displayName,
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            areaName: complaintData.areaName || 'Unknown Area'
        };

        const docRef = await firebase.db.collection('complaints').add(complaint);
        showToast('Complaint submitted successfully! Tracking ID: ' + docRef.id.substring(0, 8), 'success');
        setState({ view: 'complaints' });
        await loadComplaints();
    } catch (error) {
        console.error('Submit complaint error:', error);
        showToast('Failed to submit complaint. Please try again.', 'error');
    }
}

window.loadComplaints = async function() {
    if (!state.user || !firebase.db) return;

    try {
        let query = firebase.db.collection('complaints');

        if (!state.user.isAdmin) {
            // Remove ordering temporarily or change to single field order
            query = query.where('userId', '==', state.user.uid);
            // Remove the .orderBy('createdAt', 'desc') temporarily
            const snapshot = await query.get();
        } else {
            // For admin, still use ordering
            const snapshot = await query.orderBy('createdAt', 'desc').get();
        }

        const snapshot = await query.get(); // Use get() instead of orderBy()
        const complaints = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        // Sort manually by createdAt
        complaints.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        setState({ allComplaints: complaints });
    } catch (error) {
        console.warn('Load complaints error:', error);
        showToast('Failed to load complaints', 'error');
    }
};

window.updateComplaintStatus = async function(complaintId, status) {
    if (!state.user?.isAdmin) {
        showToast('Admin access required', 'error');
        return;
    }

    try {
        await firebase.db.collection('complaints').doc(complaintId).update({
            status,
            updatedAt: new Date().toISOString(),
            reviewedBy: state.user.email
        });

        showToast(`Complaint ${status}`, 'success');
        await loadComplaints();
    } catch (error) {
        console.error('Update complaint error:', error);
        showToast('Failed to update complaint', 'error');
    }
};

// Global handler for complaint form
window.handleComplaintFormSubmit = (e) => {
    e.preventDefault();
    const formData = {
        title: document.getElementById('complaint-title').value,
        description: document.getElementById('complaint-description').value,
        areaName: document.getElementById('complaint-area').value,
        location: document.getElementById('complaint-location').value,
        pollutionType: document.getElementById('pollution-type').value,
        severity: document.getElementById('severity').value
    };
    submitComplaint(formData);
};