import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Building2,
  CreditCard,
  IndianRupee,
  Info,
  Lock,
  LogOut,
  RotateCcw,
  Save,
  Server,
  Sliders,
  Upload,
  User,
  Wrench,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  Input,
  Loader,
  Select,
  Textarea,
} from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getMachineryCategories } from '../../services/machineryService';
import {
  changePassword,
  getAccountProfile,
  getBusinessSettings,
  getNotificationPreferences,
  getSystemInfo,
  getUserPreferences,
  updateAccountProfile,
  updateBusinessSettings,
  updateNotificationPreferences,
  updateUserPreferences,
  uploadAccountAvatar,
  uploadBusinessLogo,
} from '../../services/settingsService';

const SECTIONS = [
  { id: 'general', label: 'General', icon: Building2 },
  { id: 'account', label: 'Account', icon: User },
  { id: 'security', label: 'Security', icon: Lock },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'operations', label: 'Operations', icon: Wrench },
  { id: 'pricing', label: 'Rental Pricing', icon: IndianRupee },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'preferences', label: 'Preferences', icon: Sliders },
  { id: 'system', label: 'System Information', icon: Server },
];

const WORKING_DAY_OPTIONS = [
  { value: 'MON', label: 'Mon' },
  { value: 'TUE', label: 'Tue' },
  { value: 'WED', label: 'Wed' },
  { value: 'THU', label: 'Thu' },
  { value: 'FRI', label: 'Fri' },
  { value: 'SAT', label: 'Sat' },
  { value: 'SUN', label: 'Sun' },
];

const NOTIFICATION_CATEGORY_LABELS = {
  BOOKING: { label: 'Booking Requests & Approvals', desc: 'New bookings, approvals, rejections, and cancellations' },
  SCHEDULING: { label: 'Scheduling & Allocation', desc: 'Machine & operator allocations and schedule updates' },
  JOB: { label: 'Job Execution & Verification', desc: 'Job starts, completions, evidence, and manager reviews' },
  INVOICE: { label: 'Invoices & Billing', desc: 'Invoice generation and billing status updates' },
  PAYMENT: { label: 'Payments & Collections', desc: 'Payment confirmations and receipts' },
  MAINTENANCE: { label: 'Machinery & Maintenance', desc: 'Scheduled servicing, breakdowns, and completions' },
  FUEL: { label: 'Fuel Management', desc: 'High fuel consumption alerts and logs' },
  PAYROLL: { label: 'Operator Payroll', desc: 'Payroll calculations, approvals, and payouts' },
  SUBSIDY: { label: 'Subsidy Applications', desc: 'Applications, approvals, rejections, and disbursements' },
  SYSTEM: { label: 'System & Farmer Onboarding', desc: 'New farmer/field registrations and system announcements' },
};

const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1').replace(/\/api\/v1\/?$/, '');

function resolveAssetUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_ORIGIN}${url}`;
}

export default function OwnerSettingsPage() {
  const { logout } = useAuth();
  const { setLanguage } = useLanguage();

  const [activeSection, setActiveSection] = useState('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dirty, setDirty] = useState(false);

  const [savedBusiness, setSavedBusiness] = useState(null);
  const [businessForm, setBusinessForm] = useState(null);

  const [savedAccount, setSavedAccount] = useState(null);
  const [accountForm, setAccountForm] = useState({ name: '', email: '', phone: '', avatarUrl: '', lastLoginAt: null });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [notifPrefs, setNotifPrefs] = useState([]);
  const [savedNotifPrefs, setSavedNotifPrefs] = useState([]);

  const [userPrefs, setUserPrefs] = useState({
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    language: 'en',
    defaultDashboardView: 'OVERVIEW',
    tableRowsPerPage: 10,
    theme: 'LIGHT',
  });
  const [savedUserPrefs, setSavedUserPrefs] = useState(null);

  const [categories, setCategories] = useState([]);
  const [systemInfo, setSystemInfo] = useState(null);

  const loadAllSettings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [bizRes, accRes, notifRes, prefRes, sysRes, catRes] = await Promise.all([
        getBusinessSettings(),
        getAccountProfile(),
        getNotificationPreferences(),
        getUserPreferences(),
        getSystemInfo(),
        getMachineryCategories(),
      ]);

      const biz = bizRes.data?.settings || {};
      setSavedBusiness(biz);
      setBusinessForm({
        ...biz,
        workingDays: Array.isArray(biz.workingDays) ? biz.workingDays : ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
        acceptedPaymentMethods: Array.isArray(biz.acceptedPaymentMethods)
          ? biz.acceptedPaymentMethods
          : ['CASH', 'UPI', 'BANK_TRANSFER'],
        categoryDefaultRates: biz.categoryDefaultRates || {},
      });

      const acc = accRes.data?.user || {};
      setSavedAccount(acc);
      setAccountForm({
        name: acc.name || '',
        email: acc.email || '',
        phone: acc.phone || '',
        avatarUrl: acc.avatarUrl || '',
        lastLoginAt: acc.lastLoginAt || null,
        role: acc.role || 'OWNER',
      });

      const nPrefs = notifRes.data?.preferences || [];
      setNotifPrefs(nPrefs);
      setSavedNotifPrefs(nPrefs);

      const uPrefs = prefRes.data?.preferences || {};
      const normalizedUPrefs = {
        dateFormat: uPrefs.dateFormat || 'DD/MM/YYYY',
        timeFormat: uPrefs.timeFormat || '24h',
        language: uPrefs.language || 'en',
        defaultDashboardView: uPrefs.defaultDashboardView || 'OVERVIEW',
        tableRowsPerPage: uPrefs.tableRowsPerPage || 10,
        theme: uPrefs.theme || 'LIGHT',
      };
      setUserPrefs(normalizedUPrefs);
      setSavedUserPrefs(normalizedUPrefs);

      setSystemInfo(sysRes.data?.info || null);
      setCategories(catRes.data?.categories || []);
      setDirty(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load owner settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllSettings();
  }, [loadAllSettings]);

  useEffect(() => {
    function handleBeforeUnload(e) {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = '';
    }
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirty]);

  function handleSectionChange(nextId) {
    if (nextId === activeSection) return;
    if (dirty && !window.confirm('You have unsaved changes. Discard them and switch section?')) {
      return;
    }
    setDirty(false);
    setError('');
    setSuccess('');
    setActiveSection(nextId);
  }

  function updateBizField(field, value) {
    setDirty(true);
    setBusinessForm((prev) => ({ ...prev, [field]: value }));
  }

  function toggleArrayField(field, item) {
    setDirty(true);
    setBusinessForm((prev) => {
      const current = Array.isArray(prev[field]) ? prev[field] : [];
      const exists = current.includes(item);
      const next = exists ? current.filter((v) => v !== item) : [...current, item];
      return { ...prev, [field]: next };
    });
  }

  async function handleSaveBusiness(payloadOverride = null, successMsg = 'Settings saved successfully.') {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const payload = payloadOverride || {
        businessName: businessForm.businessName,
        businessEmail: businessForm.businessEmail || '',
        businessPhone: businessForm.businessPhone || '',
        address: businessForm.address || '',
        state: businessForm.state || '',
        district: businessForm.district || '',
        village: businessForm.village || '',
        pinCode: businessForm.pinCode || '',
        description: businessForm.description || '',
        gstNumber: businessForm.gstNumber || '',
        currency: businessForm.currency,
        timezone: businessForm.timezone,
        workingDays: businessForm.workingDays,
        openingTime: businessForm.openingTime,
        closingTime: businessForm.closingTime,
        breakDurationMinutes: Number(businessForm.breakDurationMinutes),
        minBookingHours: Number(businessForm.minBookingHours),
        maxBookingHours: Number(businessForm.maxBookingHours),
        cancellationCutoffHours: Number(businessForm.cancellationCutoffHours),
        bookingAdvanceHours: Number(businessForm.bookingAdvanceHours),
        requireManagerApproval: Boolean(businessForm.requireManagerApproval),
        defaultBufferMinutes: Number(businessForm.defaultBufferMinutes),
        travelBufferMinutes: Number(businessForm.travelBufferMinutes),
        defaultAreaUnit: businessForm.defaultAreaUnit,
        bighaToAcreFactor: Number(businessForm.bighaToAcreFactor),
        defaultPricingUnit: businessForm.defaultPricingUnit,
        defaultHourlyRate:
          businessForm.defaultHourlyRate !== '' && businessForm.defaultHourlyRate != null
            ? Number(businessForm.defaultHourlyRate)
            : null,
        defaultAcreageRate:
          businessForm.defaultAcreageRate !== '' && businessForm.defaultAcreageRate != null
            ? Number(businessForm.defaultAcreageRate)
            : null,
        defaultDailyRate:
          businessForm.defaultDailyRate !== '' && businessForm.defaultDailyRate != null
            ? Number(businessForm.defaultDailyRate)
            : null,
        categoryDefaultRates: businessForm.categoryDefaultRates || null,
        acceptedPaymentMethods: businessForm.acceptedPaymentMethods,
        upiId: businessForm.upiId || '',
        bankInstructions: businessForm.bankInstructions || '',
        paymentTerms: businessForm.paymentTerms || '',
        defaultPaymentDueDays: Number(businessForm.defaultPaymentDueDays),
      };

      const res = await updateBusinessSettings(payload);
      const updated = res.data?.settings;
      setSavedBusiness(updated);
      setBusinessForm((prev) => ({ ...prev, ...updated }));
      setDirty(false);
      setSuccess(successMsg);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save business settings.');
    } finally {
      setSaving(false);
    }
  }

  async function handleLogoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await uploadBusinessLogo(file);
      const updated = res.data?.settings;
      setSavedBusiness(updated);
      setBusinessForm((prev) => ({ ...prev, logoUrl: updated.logoUrl }));
      setSuccess('Business logo uploaded successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload business logo.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAccount(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await updateAccountProfile({
        name: accountForm.name,
        email: accountForm.email,
        phone: accountForm.phone || null,
      });
      const updated = res.data?.user;
      setSavedAccount(updated);
      setAccountForm((prev) => ({ ...prev, ...updated }));
      setDirty(false);
      setSuccess('Account profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update account profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await uploadAccountAvatar(file);
      const updated = res.data?.user;
      setSavedAccount(updated);
      setAccountForm((prev) => ({ ...prev, avatarUrl: updated.avatarUrl }));
      setSuccess('Profile picture updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload profile picture.');
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await changePassword(passwordForm);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setDirty(false);
      setSuccess('Password changed successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveNotifications() {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await updateNotificationPreferences(notifPrefs);
      const updated = res.data?.preferences || notifPrefs;
      setNotifPrefs(updated);
      setSavedNotifPrefs(updated);
      setDirty(false);
      setSuccess('Notification preferences saved.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save notification preferences.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveUserPreferences() {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await updateUserPreferences({
        ...userPrefs,
        tableRowsPerPage: Number(userPrefs.tableRowsPerPage),
      });
      const updated = res.data?.preferences || userPrefs;
      setUserPrefs(updated);
      setSavedUserPrefs(updated);
      setLanguage(updated.language || 'en');
      setDirty(false);
      setSuccess('System & display preferences saved.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  }

  if (loading || !businessForm) {
    return (
      <DashboardLayout title="Owner Settings" subtitle="Configure business, operations, pricing, and account preferences">
        <Loader label="Loading Owner Settings..." />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Owner Settings"
      subtitle="Manage business profile, operational rules, pricing defaults, notifications, and system preferences"
    >
      <div className="settings-layout">
        <aside className="settings-nav" aria-label="Settings sections">
          {SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                className={`settings-nav__item ${active ? 'settings-nav__item--active' : ''}`}
                onClick={() => handleSectionChange(sec.id)}
              >
                <Icon size={16} />
                <span>{sec.label}</span>
              </button>
            );
          })}
        </aside>

        <div className="settings-content">
          {error && (
            <div className="auth-alert-error" role="alert" style={{ marginBottom: '16px' }}>
              {error}
            </div>
          )}
          {success && (
            <div className="alert alert--success" role="status" style={{ marginBottom: '16px' }}>
              {success}
            </div>
          )}

          {activeSection === 'general' && (
            <Card
              title="General & Business Profile"
              subtitle="Business identity, operating location, GST, currency, and timezone"
            >
              <div className="flex flex-col gap-md">
                <div className="settings-upload-row">
                  <div className="settings-logo-preview">
                    {businessForm.logoUrl ? (
                      <img src={resolveAssetUrl(businessForm.logoUrl)} alt="Business logo" />
                    ) : (
                      <Building2 size={28} className="text-muted" />
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">Business Logo</div>
                    <div className="text-xs text-muted" style={{ marginBottom: '8px' }}>
                      PNG, JPG, or WebP (max 3 MB)
                    </div>
                    <label className="btn btn--secondary btn--sm" style={{ cursor: 'pointer' }}>
                      <Upload size={14} /> Upload Logo
                      <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={handleLogoUpload} />
                    </label>
                  </div>
                </div>

                <div className="form-grid-2">
                  <Input
                    id="biz-name"
                    label="Business Name"
                    required
                    value={businessForm.businessName || ''}
                    onChange={(e) => updateBizField('businessName', e.target.value)}
                  />
                  <Input
                    id="biz-email"
                    label="Business Email"
                    type="email"
                    value={businessForm.businessEmail || ''}
                    onChange={(e) => updateBizField('businessEmail', e.target.value)}
                  />
                  <Input
                    id="biz-phone"
                    label="Business Phone"
                    value={businessForm.businessPhone || ''}
                    onChange={(e) => updateBizField('businessPhone', e.target.value)}
                  />
                  <Input
                    id="biz-gst"
                    label="GST Number (optional)"
                    value={businessForm.gstNumber || ''}
                    onChange={(e) => updateBizField('gstNumber', e.target.value)}
                  />
                  <Input
                    id="biz-address"
                    label="Business Address"
                    value={businessForm.address || ''}
                    onChange={(e) => updateBizField('address', e.target.value)}
                  />
                  <Input
                    id="biz-village"
                    label="Village / Operating Area"
                    value={businessForm.village || ''}
                    onChange={(e) => updateBizField('village', e.target.value)}
                  />
                  <Input
                    id="biz-district"
                    label="District"
                    value={businessForm.district || ''}
                    onChange={(e) => updateBizField('district', e.target.value)}
                  />
                  <Input
                    id="biz-state"
                    label="State"
                    value={businessForm.state || ''}
                    onChange={(e) => updateBizField('state', e.target.value)}
                  />
                  <Input
                    id="biz-pin"
                    label="PIN Code"
                    value={businessForm.pinCode || ''}
                    onChange={(e) => updateBizField('pinCode', e.target.value)}
                  />
                  <Select
                    id="biz-currency"
                    label="Currency"
                    value={businessForm.currency || 'INR'}
                    onChange={(e) => updateBizField('currency', e.target.value)}
                    options={[{ value: 'INR', label: 'INR (₹)' }]}
                  />
                  <Select
                    id="biz-tz"
                    label="Time Zone"
                    value={businessForm.timezone || 'Asia/Kolkata'}
                    onChange={(e) => updateBizField('timezone', e.target.value)}
                    options={[
                      { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST)' },
                      { value: 'UTC', label: 'UTC' },
                    ]}
                  />
                </div>

                <Textarea
                  id="biz-desc"
                  label="Business Description"
                  value={businessForm.description || ''}
                  onChange={(e) => updateBizField('description', e.target.value)}
                />

                <div className="settings-actions">
                  <Button
                    variant="secondary"
                    icon={RotateCcw}
                    onClick={() => {
                      setBusinessForm(savedBusiness);
                      setDirty(false);
                    }}
                  >
                    Reset
                  </Button>
                  <Button
                    icon={Save}
                    loading={saving}
                    onClick={() => handleSaveBusiness(null, 'Business profile saved.')}
                  >
                    Save Changes
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {activeSection === 'account' && (
            <Card title="Owner Account Settings" subtitle="Update your personal profile details and picture">
              <form onSubmit={handleSaveAccount} className="flex flex-col gap-md">
                <div className="settings-upload-row">
                  <div className="settings-logo-preview">
                    {accountForm.avatarUrl ? (
                      <img src={resolveAssetUrl(accountForm.avatarUrl)} alt="Profile avatar" />
                    ) : (
                      <User size={28} className="text-muted" />
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">Profile Picture</div>
                    <div className="text-xs text-muted" style={{ marginBottom: '8px' }}>
                      PNG, JPG, or WebP (max 3 MB)
                    </div>
                    <label className="btn btn--secondary btn--sm" style={{ cursor: 'pointer' }}>
                      <Upload size={14} /> Upload Photo
                      <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={handleAvatarUpload} />
                    </label>
                  </div>
                </div>

                <div className="form-grid-2">
                  <Input
                    id="acc-name"
                    label="Full Name"
                    required
                    value={accountForm.name}
                    onChange={(e) => {
                      setDirty(true);
                      setAccountForm((p) => ({ ...p, name: e.target.value }));
                    }}
                  />
                  <Input
                    id="acc-email"
                    label="Email Address"
                    type="email"
                    required
                    value={accountForm.email}
                    onChange={(e) => {
                      setDirty(true);
                      setAccountForm((p) => ({ ...p, email: e.target.value }));
                    }}
                  />
                  <Input
                    id="acc-phone"
                    label="Phone Number"
                    value={accountForm.phone || ''}
                    onChange={(e) => {
                      setDirty(true);
                      setAccountForm((p) => ({ ...p, phone: e.target.value }));
                    }}
                  />
                </div>

                <div className="settings-actions">
                  <Button
                    type="button"
                    variant="secondary"
                    icon={RotateCcw}
                    onClick={() => {
                      setAccountForm((p) => ({ ...p, ...savedAccount }));
                      setDirty(false);
                    }}
                  >
                    Reset
                  </Button>
                  <Button type="submit" icon={Save} loading={saving}>
                    Save Account
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {activeSection === 'security' && (
            <div className="flex flex-col gap-lg">
              <Card title="Current Session" subtitle="Active authenticated account details">
                <div className="form-grid-2">
                  <div>
                    <div className="text-xs text-muted">Signed In As</div>
                    <div className="font-semibold">{accountForm.name} ({accountForm.email})</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted">Last Login</div>
                    <div className="font-semibold">
                      {accountForm.lastLoginAt
                        ? new Date(accountForm.lastLoginAt).toLocaleString('en-IN')
                        : 'Current session'}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-muted" style={{ marginTop: '12px' }}>
                  Authentication uses stateless JWT tokens; individual remote session tracking is not active.
                </div>
                <div style={{ marginTop: '14px' }}>
                  <Button variant="danger" size="sm" icon={LogOut} onClick={logout}>
                    Logout Current Session
                  </Button>
                </div>
              </Card>

              <Card title="Change Password" subtitle="Verify your current password before setting a new one">
                <form onSubmit={handleChangePassword} className="flex flex-col gap-md">
                  <div className="form-grid-2">
                    <Input
                      id="pwd-current"
                      label="Current Password"
                      type="password"
                      required
                      value={passwordForm.currentPassword}
                      onChange={(e) => {
                        setDirty(true);
                        setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }));
                      }}
                    />
                    <div />
                    <Input
                      id="pwd-new"
                      label="New Password"
                      type="password"
                      required
                      hint="Minimum 8 characters"
                      value={passwordForm.newPassword}
                      onChange={(e) => {
                        setDirty(true);
                        setPasswordForm((p) => ({ ...p, newPassword: e.target.value }));
                      }}
                    />
                    <Input
                      id="pwd-confirm"
                      label="Confirm New Password"
                      type="password"
                      required
                      value={passwordForm.confirmPassword}
                      onChange={(e) => {
                        setDirty(true);
                        setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }));
                      }}
                    />
                  </div>
                  <div className="settings-actions">
                    <Button type="submit" icon={Save} loading={saving}>
                      Update Password
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          )}

          {activeSection === 'notifications' && (
            <Card
              title="Notification Preferences"
              subtitle="Choose which in-app notifications you receive across categories"
            >
              <div className="flex flex-col gap-md">
                <div className="text-xs text-muted" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Info size={14} />
                  In-app notifications are active. External email delivery is not configured in this environment.
                </div>

                <div className="settings-pref-list">
                  {notifPrefs.map((pref) => {
                    const meta = NOTIFICATION_CATEGORY_LABELS[pref.category] || {
                      label: pref.category,
                      desc: '',
                    };
                    return (
                      <label key={pref.category} className="settings-pref-row">
                        <div>
                          <div className="font-semibold text-sm">{meta.label}</div>
                          <div className="text-xs text-muted">{meta.desc}</div>
                        </div>
                        <input
                          type="checkbox"
                          checked={Boolean(pref.inAppEnabled)}
                          onChange={(e) => {
                            setDirty(true);
                            setNotifPrefs((prev) =>
                              prev.map((item) =>
                                item.category === pref.category
                                  ? { ...item, inAppEnabled: e.target.checked }
                                  : item
                              )
                            );
                          }}
                        />
                      </label>
                    );
                  })}
                </div>

                <div className="settings-actions">
                  <Button
                    variant="secondary"
                    icon={RotateCcw}
                    onClick={() => {
                      setNotifPrefs(savedNotifPrefs);
                      setDirty(false);
                    }}
                  >
                    Reset
                  </Button>
                  <Button icon={Save} loading={saving} onClick={handleSaveNotifications}>
                    Save Notification Preferences
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {activeSection === 'operations' && (
            <Card
              title="Business Operations Settings"
              subtitle="Operating hours, booking rules, scheduling buffers, and area unit conversion"
            >
              <div className="flex flex-col gap-md">
                <div>
                  <div className="text-sm font-semibold" style={{ marginBottom: '8px' }}>
                    Working Days
                  </div>
                  <div className="flex flex-wrap gap-xs">
                    {WORKING_DAY_OPTIONS.map((d) => {
                      const active = businessForm.workingDays?.includes(d.value);
                      return (
                        <button
                          key={d.value}
                          type="button"
                          className={`btn btn--sm ${active ? 'btn--primary' : 'btn--secondary'}`}
                          onClick={() => toggleArrayField('workingDays', d.value)}
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="form-grid-2">
                  <Input
                    id="op-open"
                    label="Opening Time"
                    type="time"
                    value={businessForm.openingTime || '06:00'}
                    onChange={(e) => updateBizField('openingTime', e.target.value)}
                  />
                  <Input
                    id="op-close"
                    label="Closing Time"
                    type="time"
                    value={businessForm.closingTime || '20:00'}
                    onChange={(e) => updateBizField('closingTime', e.target.value)}
                  />
                  <Input
                    id="op-break"
                    label="Break Duration (minutes)"
                    type="number"
                    min="0"
                    max="240"
                    value={businessForm.breakDurationMinutes ?? 30}
                    onChange={(e) => updateBizField('breakDurationMinutes', e.target.value)}
                  />
                  <Input
                    id="op-buffer"
                    label="Default Job Buffer (minutes)"
                    type="number"
                    min="0"
                    max="180"
                    value={businessForm.defaultBufferMinutes ?? 30}
                    onChange={(e) => updateBizField('defaultBufferMinutes', e.target.value)}
                  />
                  <Input
                    id="op-travel"
                    label="Travel Time Buffer (minutes)"
                    type="number"
                    min="0"
                    max="180"
                    value={businessForm.travelBufferMinutes ?? 15}
                    onChange={(e) => updateBizField('travelBufferMinutes', e.target.value)}
                  />
                  <Input
                    id="op-min-hrs"
                    label="Minimum Booking Duration (hours)"
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={businessForm.minBookingHours ?? 1}
                    onChange={(e) => updateBizField('minBookingHours', e.target.value)}
                  />
                  <Input
                    id="op-max-hrs"
                    label="Maximum Booking Duration (hours)"
                    type="number"
                    step="0.5"
                    min="1"
                    value={businessForm.maxBookingHours ?? 12}
                    onChange={(e) => updateBizField('maxBookingHours', e.target.value)}
                  />
                  <Input
                    id="op-cancel-cutoff"
                    label="Cancellation Cutoff (hours before)"
                    type="number"
                    min="0"
                    value={businessForm.cancellationCutoffHours ?? 4}
                    onChange={(e) => updateBizField('cancellationCutoffHours', e.target.value)}
                  />
                  <Input
                    id="op-advance"
                    label="Minimum Advance Notice (hours)"
                    type="number"
                    min="0"
                    value={businessForm.bookingAdvanceHours ?? 2}
                    onChange={(e) => updateBizField('bookingAdvanceHours', e.target.value)}
                  />
                  <Select
                    id="op-unit"
                    label="Default Area Measurement Unit"
                    value={businessForm.defaultAreaUnit || 'ACRE'}
                    onChange={(e) => updateBizField('defaultAreaUnit', e.target.value)}
                    options={[
                      { value: 'ACRE', label: 'Acre' },
                      { value: 'HECTARE', label: 'Hectare' },
                      { value: 'BIGHA', label: 'Bigha' },
                    ]}
                  />
                  <Input
                    id="op-bigha"
                    label="Regional Bigha to Acre Factor"
                    type="number"
                    step="0.0001"
                    min="0.01"
                    hint="1 Bigha = X Acres (e.g. 0.625)"
                    value={businessForm.bighaToAcreFactor ?? 0.625}
                    onChange={(e) => updateBizField('bighaToAcreFactor', e.target.value)}
                  />
                </div>

                <label className="settings-pref-row">
                  <div>
                    <div className="font-semibold text-sm">Require Manager Approval for Bookings</div>
                    <div className="text-xs text-muted">
                      New farmer requests stay PENDING until reviewed by a Manager or Owner
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(businessForm.requireManagerApproval)}
                    onChange={(e) => updateBizField('requireManagerApproval', e.target.checked)}
                  />
                </label>

                <div className="settings-actions">
                  <Button
                    variant="secondary"
                    icon={RotateCcw}
                    onClick={() => {
                      setBusinessForm(savedBusiness);
                      setDirty(false);
                    }}
                  >
                    Reset
                  </Button>
                  <Button
                    icon={Save}
                    loading={saving}
                    onClick={() => handleSaveBusiness(null, 'Operational settings saved.')}
                  >
                    Save Operations
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {activeSection === 'pricing' && (
            <Card
              title="Rental Pricing Defaults"
              subtitle="Fallback rates used when machinery-specific rates are not set; historical invoices remain unchanged"
            >
              <div className="flex flex-col gap-md">
                <div className="form-grid-2">
                  <Select
                    id="prc-unit"
                    label="Default Rental Pricing Unit"
                    value={businessForm.defaultPricingUnit || 'ACRE'}
                    onChange={(e) => updateBizField('defaultPricingUnit', e.target.value)}
                    options={[
                      { value: 'ACRE', label: 'Per Acre' },
                      { value: 'HOUR', label: 'Per Hour' },
                      { value: 'DAY', label: 'Per Day' },
                    ]}
                  />
                  <Input
                    id="prc-hourly"
                    label="Default Hourly Rate (INR)"
                    type="number"
                    min="0"
                    step="0.01"
                    value={businessForm.defaultHourlyRate ?? ''}
                    onChange={(e) => updateBizField('defaultHourlyRate', e.target.value)}
                  />
                  <Input
                    id="prc-acre"
                    label="Default Acreage Rate (INR)"
                    type="number"
                    min="0"
                    step="0.01"
                    value={businessForm.defaultAcreageRate ?? ''}
                    onChange={(e) => updateBizField('defaultAcreageRate', e.target.value)}
                  />
                  <Input
                    id="prc-daily"
                    label="Default Daily Rate (INR)"
                    type="number"
                    min="0"
                    step="0.01"
                    value={businessForm.defaultDailyRate ?? ''}
                    onChange={(e) => updateBizField('defaultDailyRate', e.target.value)}
                  />
                </div>

                {categories.length > 0 && (
                  <div>
                    <div className="text-sm font-semibold" style={{ marginBottom: '8px' }}>
                      Category Default Acreage Rates (INR/acre, optional)
                    </div>
                    <div className="form-grid-2">
                      {categories.map((cat) => (
                        <Input
                          key={cat.id}
                          id={`cat-rate-${cat.id}`}
                          label={cat.name}
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="Uses machine rate if blank"
                          value={businessForm.categoryDefaultRates?.[cat.id]?.acreageRate ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDirty(true);
                            setBusinessForm((prev) => ({
                              ...prev,
                              categoryDefaultRates: {
                                ...(prev.categoryDefaultRates || {}),
                                [cat.id]: {
                                  ...(prev.categoryDefaultRates?.[cat.id] || {}),
                                  acreageRate: val === '' ? null : Number(val),
                                },
                              },
                            }));
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div className="settings-actions">
                  <Button
                    variant="secondary"
                    icon={RotateCcw}
                    onClick={() => {
                      setBusinessForm(savedBusiness);
                      setDirty(false);
                    }}
                  >
                    Reset
                  </Button>
                  <Button
                    icon={Save}
                    loading={saving}
                    onClick={() => handleSaveBusiness(null, 'Rental pricing defaults saved.')}
                  >
                    Save Pricing
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {activeSection === 'payments' && (
            <Card
              title="Payment Settings"
              subtitle="Accepted payment methods, UPI / bank instructions, and invoice due terms"
            >
              <div className="flex flex-col gap-md">
                <div>
                  <div className="text-sm font-semibold" style={{ marginBottom: '8px' }}>
                    Accepted Payment Methods
                  </div>
                  <div className="flex flex-wrap gap-sm">
                    {[
                      { value: 'CASH', label: 'Cash' },
                      { value: 'UPI', label: 'UPI' },
                      { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
                    ].map((m) => (
                      <label key={m.value} className="flex items-center gap-xs text-sm">
                        <input
                          type="checkbox"
                          checked={businessForm.acceptedPaymentMethods?.includes(m.value)}
                          onChange={() => toggleArrayField('acceptedPaymentMethods', m.value)}
                        />
                        {m.label}
                      </label>
                    ))}
                  </div>
                  <div className="text-xs text-muted" style={{ marginTop: '6px' }}>
                    Payments are recorded manually upon confirmation; no live online payment gateway is connected.
                  </div>
                </div>

                <div className="form-grid-2">
                  <Input
                    id="pay-upi"
                    label="Business UPI ID"
                    placeholder="e.g. dhartiagri@upi"
                    value={businessForm.upiId || ''}
                    onChange={(e) => updateBizField('upiId', e.target.value)}
                  />
                  <Input
                    id="pay-due-days"
                    label="Default Payment Due Period (days)"
                    type="number"
                    min="0"
                    max="180"
                    value={businessForm.defaultPaymentDueDays ?? 7}
                    onChange={(e) => updateBizField('defaultPaymentDueDays', e.target.value)}
                  />
                </div>

                <Textarea
                  id="pay-bank"
                  label="Bank Payment Instructions"
                  placeholder="Account holder name, bank name, IFSC, branch instructions (no passwords or PINs)"
                  value={businessForm.bankInstructions || ''}
                  onChange={(e) => updateBizField('bankInstructions', e.target.value)}
                />

                <Textarea
                  id="pay-terms"
                  label="Payment Terms"
                  value={businessForm.paymentTerms || ''}
                  onChange={(e) => updateBizField('paymentTerms', e.target.value)}
                />

                <div className="settings-actions">
                  <Button
                    variant="secondary"
                    icon={RotateCcw}
                    onClick={() => {
                      setBusinessForm(savedBusiness);
                      setDirty(false);
                    }}
                  >
                    Reset
                  </Button>
                  <Button
                    icon={Save}
                    loading={saving}
                    onClick={() => handleSaveBusiness(null, 'Payment settings saved.')}
                  >
                    Save Payment Settings
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {activeSection === 'preferences' && (
            <Card title="Data & System Preferences" subtitle="Personal display formatting, language, and table defaults">
              <div className="flex flex-col gap-md">
                <div className="form-grid-2">
                  <Select
                    id="pref-date"
                    label="Date Format"
                    value={userPrefs.dateFormat}
                    onChange={(e) => {
                      setDirty(true);
                      setUserPrefs((p) => ({ ...p, dateFormat: e.target.value }));
                    }}
                    options={[
                      { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
                      { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
                      { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
                    ]}
                  />
                  <Select
                    id="pref-time"
                    label="Time Format"
                    value={userPrefs.timeFormat}
                    onChange={(e) => {
                      setDirty(true);
                      setUserPrefs((p) => ({ ...p, timeFormat: e.target.value }));
                    }}
                    options={[
                      { value: '24h', label: '24-hour (14:30)' },
                      { value: '12h', label: '12-hour (02:30 PM)' },
                    ]}
                  />
                  <Select
                    id="pref-lang"
                    label="Language Preference"
                    value={userPrefs.language}
                    onChange={(e) => {
                      setDirty(true);
                      setUserPrefs((p) => ({ ...p, language: e.target.value }));
                    }}
                    options={[
                      { value: 'en', label: 'English' },
                      { value: 'hi', label: 'Hindi' },
                    ]}
                  />
                  <Select
                    id="pref-dash"
                    label="Default Dashboard View"
                    value={userPrefs.defaultDashboardView}
                    onChange={(e) => {
                      setDirty(true);
                      setUserPrefs((p) => ({ ...p, defaultDashboardView: e.target.value }));
                    }}
                    options={[
                      { value: 'OVERVIEW', label: 'Business Analytics Overview' },
                      { value: 'ANALYTICS', label: 'Financial Reports' },
                      { value: 'OPERATIONS', label: 'Operations & Bookings' },
                    ]}
                  />
                  <Select
                    id="pref-rows"
                    label="Table Rows Per Page"
                    value={String(userPrefs.tableRowsPerPage)}
                    onChange={(e) => {
                      setDirty(true);
                      setUserPrefs((p) => ({ ...p, tableRowsPerPage: Number(e.target.value) }));
                    }}
                    options={[
                      { value: '10', label: '10 rows' },
                      { value: '20', label: '20 rows' },
                      { value: '50', label: '50 rows' },
                    ]}
                  />
                  <Select
                    id="pref-theme"
                    label="Theme"
                    value={userPrefs.theme}
                    onChange={(e) => {
                      setDirty(true);
                      setUserPrefs((p) => ({ ...p, theme: e.target.value }));
                    }}
                    options={[{ value: 'LIGHT', label: 'Odoo Plum Light' }]}
                  />
                </div>

                <div className="settings-actions">
                  <Button
                    variant="secondary"
                    icon={RotateCcw}
                    onClick={() => {
                      setUserPrefs(savedUserPrefs);
                      setDirty(false);
                    }}
                  >
                    Reset
                  </Button>
                  <Button icon={Save} loading={saving} onClick={handleSaveUserPreferences}>
                    Save Preferences
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {activeSection === 'system' && (
            <Card title="System Information" subtitle="Read-only application and database health status">
              <div className="form-grid-2">
                <div>
                  <div className="text-xs text-muted">Application Name</div>
                  <div className="font-semibold">{systemInfo?.applicationName || 'Dharti Agri Rentals'}</div>
                </div>
                <div>
                  <div className="text-xs text-muted">Version</div>
                  <div className="font-semibold">v{systemInfo?.version || '0.1.0'}</div>
                </div>
                <div>
                  <div className="text-xs text-muted">Database Status</div>
                  <div style={{ marginTop: '4px' }}>
                    <Badge variant={systemInfo?.databaseStatus === 'CONNECTED' ? 'success' : 'danger'}>
                      {systemInfo?.databaseStatus || 'UNKNOWN'}
                    </Badge>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted">System Status</div>
                  <div style={{ marginTop: '4px' }}>
                    <Badge variant={systemInfo?.systemStatus === 'OPERATIONAL' ? 'success' : 'warning'}>
                      {systemInfo?.systemStatus || 'UNKNOWN'}
                    </Badge>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted">Backup Status</div>
                  <div className="text-sm">{systemInfo?.backupInfo || 'Not configured'}</div>
                </div>
                <div>
                  <div className="text-xs text-muted">Last Health Check</div>
                  <div className="text-sm">
                    {systemInfo?.checkedAt ? new Date(systemInfo.checkedAt).toLocaleString('en-IN') : '—'}
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
