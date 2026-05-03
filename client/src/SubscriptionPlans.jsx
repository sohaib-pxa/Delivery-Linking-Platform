import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import ConfirmDialog from './ConfirmDialog';
import { createSubscription, deleteSubscription, getMySubscription, updateSubscription } from './services/subscriptionService';
import { createSubscriptionRequest, getMySubscriptionRequest } from './services/subscriptionRequestService';
import { toastError, toastSuccess } from './services/toastService';
import { SUBSCRIPTION_PLANS } from './subscriptionPlansData';
import './SubscriptionPlans.css';

const SubscriptionPlans = ({ onNavigate }) => {
  const navigate = useNavigate();
  const [mySub, setMySub] = useState(null);
  const [myRequest, setMyRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoadingTier, setActionLoadingTier] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [attachmentFile, setAttachmentFile] = useState(null);
  const attachmentRef = React.useRef(null);

  const plans = useMemo(() => SUBSCRIPTION_PLANS, []);

  const loadMySubscription = async () => {
    setLoading(true);
    setError('');

    try {
      const [sub, req] = await Promise.all([
        getMySubscription(),
        getMySubscriptionRequest(),
      ]);
      setMySub(sub || null);
      setMyRequest(req || null);
    } catch (err) {
      setError(err?.message || 'Failed to load your subscription.');
      setMySub(null);
      setMyRequest(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMySubscription();
  }, []);

  useEffect(() => {
    if (!error) return;
    toastError(error);
  }, [error]);

  const handleBack = () => {
    if (onNavigate) {
      onNavigate('dashboard');
      return;
    }

    navigate('/dashboard');
  };

  const handleSelectOrUpdate = async (plan) => {
    setError('');
    setActionLoadingTier(plan.tier);

    try {
      if (!mySub) {
        // Send a request to admin instead of creating directly
        const request = await createSubscriptionRequest(plan.tier, attachmentFile || undefined);
        setMyRequest(request);
        setAttachmentFile(null);
        toastSuccess('Request sent', { description: 'Your subscription request has been sent to the admin for approval.' });
      } else {
        const updated = await updateSubscription(mySub.sub_ID, {
          tier: plan.tier,
          isActive: true,
          endDate: mySub.endDate || null,
        });
        setMySub(updated);
        toastSuccess('Subscription updated');
      }
    } catch (err) {
      setError(err?.message || 'Failed to update subscription.');
    } finally {
      setActionLoadingTier('');
    }
  };

  const handleDelete = async () => {
    if (!mySub?.sub_ID) return;

    setDeleteLoading(true);
    setError('');

    try {
      await deleteSubscription(mySub.sub_ID);
      setMySub(null);
      toastSuccess('Subscription deleted');
    } catch (err) {
      setError(err?.message || 'Failed to delete subscription.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const openDetails = () => {
    if (!mySub?.sub_ID) return;
    onNavigate?.('subscriptionDetails', { subscriptionId: mySub.sub_ID, from: 'subscription' });
  };

  return (
    <div className="subscription-screen">
      <div className="subscription-container">
        <div className="subscription-header">
          <button className="subscription-back-btn" onClick={handleBack}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6"/>
            </svg>
          </button>
          <h1 className="subscription-header-title">Subscription Plans</h1>
          <ThemeToggle />
        </div>

        <div className="subscription-body">
          {error ? <p className="subscription-error-banner">{error}</p> : null}

          <div className="subscription-title-section">
            <p className="subscription-main-subtitle">
              Choose your<br />momentum
            </p>
            <p className="subscription-description">
              Scale your logistics with precision vitality and industrial speed.
            </p>
            <p className="subscription-description" style={{ marginTop: 6 }}>
              {loading
                ? 'Loading your current subscription...'
                : mySub
                ? `Current tier: ${mySub.tier} (ID #${mySub.sub_ID})`
                : 'You have no active subscription yet.'}
            </p>

            {myRequest?.status === 'PENDING' && !mySub && (
              <div className="sp-pending-banner">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10" stroke="#f59e0b" strokeWidth="2"/>
                  <path d="M12 8v4M12 16h.01" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <span>Your <strong>{myRequest.tier}</strong> plan request is pending admin approval.</span>
              </div>
            )}

            {myRequest?.status === 'REJECTED' && !mySub && (
              <div className="sp-pending-banner sp-pending-banner--rejected">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10" stroke="#ef4444" strokeWidth="2"/>
                  <path d="M15 9l-6 6M9 9l6 6" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <span>Your <strong>{myRequest.tier}</strong> plan request was rejected. You may try again.</span>
              </div>
            )}

            {mySub && (
              <div className="subscription-top-actions">
                <button className="plan-action-btn plan-btn-select" onClick={openDetails} type="button">
                  View Details
                </button>
                <button
                  className="plan-action-btn plan-btn-upgrade"
                  onClick={() => setConfirmDeleteOpen(true)}
                  disabled={deleteLoading}
                  type="button"
                >
                  {deleteLoading ? 'Deleting...' : 'Delete Subscription'}
                </button>
              </div>
            )}
          </div>

          {!mySub && myRequest?.status !== 'PENDING' && (
            <div className="sp-attachment-section">
              <p className="sp-attachment-label">Attach a document (optional)</p>
              <p className="sp-attachment-hint">Photo or PDF, max 5 MB — the admin will review it.</p>
              <input
                type="file"
                ref={attachmentRef}
                accept="image/*,.pdf"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  if (f.size > 5 * 1024 * 1024) {
                    toastError('File must be under 5 MB');
                    e.target.value = '';
                    return;
                  }
                  setAttachmentFile(f);
                }}
              />
              <div className="sp-attachment-row">
                <button
                  type="button"
                  className="sp-attachment-btn"
                  onClick={() => attachmentRef.current?.click()}
                >
                  Choose File
                </button>
                {attachmentFile && (
                  <span className="sp-attachment-name">
                    {attachmentFile.name}
                    <button
                      type="button"
                      className="sp-attachment-remove"
                      onClick={() => setAttachmentFile(null)}
                    >
                      ✕
                    </button>
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="plans-list">
            {plans.map((plan, index) => (
              <div 
                key={index} 
                className={`plan-card ${plan.recommended ? 'plan-card-recommended' : ''} ${plan.isBusiness ? 'plan-card-business' : ''}`}
              >
                {plan.recommended && (
                  <div className="plan-recommended-badge">RECOMMENDED</div>
                )}
                
                <div className="plan-price-corner">
                  <div className="plan-price-corner-wrapper">
                    <span className="plan-price-corner-main">{plan.price}</span>
                    {plan.priceBelow && (
                      <span className="plan-price-corner-below">{plan.priceBelow}</span>
                    )}
                  </div>
                </div>
                
                <div className="plan-card-content">
                  <h2 className="plan-name">{plan.name}</h2>
                  <p className="plan-subtitle">{plan.subtitle}</p>
                  
                  <ul className="plan-features">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="plan-feature-item">
                        <span className="plan-feature-check">✓</span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <button 
                    className={`plan-action-btn ${plan.buttonVariant === 'current' ? 'plan-btn-current' : plan.buttonVariant === 'select' ? 'plan-btn-select' : 'plan-btn-upgrade'}`}
                    disabled={loading || actionLoadingTier === plan.tier || mySub?.tier === plan.tier || myRequest?.status === 'PENDING'}
                    onClick={() => handleSelectOrUpdate(plan)}
                    type="button"
                  >
                    {actionLoadingTier === plan.tier
                      ? 'Processing...'
                      : myRequest?.status === 'PENDING' && !mySub
                      ? 'Request Pending'
                      : mySub?.tier === plan.tier
                      ? 'Current Plan'
                      : mySub
                      ? `Update to ${plan.tier}`
                      : `Request ${plan.tier}`}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete Subscription"
        message="Do you want to delete your current subscription?"
        confirmLabel="Yes"
        cancelLabel="No"
        loading={deleteLoading}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={async () => {
          await handleDelete();
          setConfirmDeleteOpen(false);
        }}
      />
    </div>
  );
};

export default SubscriptionPlans;