
export default function ProfileSetupModal({ onClose, onStart }) {
    return (
        <div className="modal-backdrop">
            <div className="modal" role="dialog" aria-modal="true" aria-labelledby="profile-setup-title">
                <h2 id="profile-setup-title" className="modal-title">Welcome to Prefill!</h2>

                <p className="modal-text">
                    You haven't created your profile yet.
                    Create a profile to save your information
                    and use it for future job applications.
                </p>

                <div className="modal-actions">
                    <button onClick={onClose} className="btn btn-outline">
                        Maybe Later
                    </button>

                    <button onClick={onStart} className="btn btn-primary">
                        Create Profile
                    </button>
                </div>
            </div>
        </div>
    );
}
