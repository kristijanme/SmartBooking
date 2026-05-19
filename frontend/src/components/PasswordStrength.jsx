import { useTranslation } from 'react-i18next';

export const PASSWORD_RULES = {
  length: (p) => p.length >= 8,
  upper: (p) => /[A-Z]/.test(p),
  lower: (p) => /[a-z]/.test(p),
  number: (p) => /[0-9]/.test(p),
  special: (p) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(p),
};

export function getPasswordScore(password) {
  return Object.values(PASSWORD_RULES).filter(fn => fn(password)).length;
}

export function isPasswordValid(password) {
  return Object.values(PASSWORD_RULES).every(fn => fn(password));
}

const STRENGTH_LABELS = ['pwd_very_weak', 'pwd_weak', 'pwd_fair', 'pwd_strong', 'pwd_very_strong'];
const STRENGTH_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#16a34a'];

export default function PasswordStrength({ password }) {
  const { t } = useTranslation();

  if (!password) return null;

  const score = getPasswordScore(password);
  const label = STRENGTH_LABELS[score - 1] || STRENGTH_LABELS[0];
  const color = STRENGTH_COLORS[score - 1] || STRENGTH_COLORS[0];

  const rules = [
    { key: 'length', label: t('pwd_req_length'), pass: PASSWORD_RULES.length(password) },
    { key: 'upper', label: t('pwd_req_upper'), pass: PASSWORD_RULES.upper(password) },
    { key: 'lower', label: t('pwd_req_lower'), pass: PASSWORD_RULES.lower(password) },
    { key: 'number', label: t('pwd_req_number'), pass: PASSWORD_RULES.number(password) },
    { key: 'special', label: t('pwd_req_special'), pass: PASSWORD_RULES.special(password) },
  ];

  return (
    <div className="password-strength">
      <div className="strength-bar-row">
        <span className="strength-label-text">{t('pwd_strength')}</span>
        <span className="strength-label-val" style={{ color }}>{t(label)}</span>
      </div>
      <div className="strength-bars">
        {[1, 2, 3, 4, 5].map(i => (
          <div
            key={i}
            className="strength-bar-seg"
            style={{ backgroundColor: i <= score ? color : 'var(--border)' }}
          />
        ))}
      </div>
      <ul className="strength-rules">
        {rules.map(rule => (
          <li key={rule.key} className={rule.pass ? 'rule-pass' : 'rule-fail'}>
            <span className="rule-icon">{rule.pass ? '✓' : '○'}</span>
            {rule.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
