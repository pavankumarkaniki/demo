
import React, { useEffect, useState } from 'react';

import {
  Building2,
  BookOpen,
  LogOut,
  GraduationCap,
  ChevronLeft,
} from 'lucide-react';

import type { UserProfile } from './AuthModal';
import './Profile.css';

type ProfileGender = 'Male' | 'Female';

interface ProfileProps {
  theme: 'cad-paper' | 'tactical-dark';
  currentUser: UserProfile | null;
  onLogout: () => void;
  onClose?: () => void;
}

const GENDER_STORAGE_KEY = 'x2-idoc-profile-gender';

const MALE_AVATAR =
  'https://res.cloudinary.com/jjazknqs/image/upload/f_auto,q_auto/Neon_Purple_Student_Avatar';

const FEMALE_AVATAR =
  'https://res.cloudinary.com/jjazknqs/image/upload/v1793772364/Futuristic_Neon_Student_Avatar.png';

const getSavedGender = (): ProfileGender => {
  try {
    return localStorage.getItem(GENDER_STORAGE_KEY) === 'Female'
      ? 'Female'
      : 'Male';
  } catch {
    return 'Male';
  }
};

export default function Profile({
  theme,
  currentUser,
  onLogout,
  onClose,
}: ProfileProps) {
  const isCad = theme === 'cad-paper';

  const [gender, setGender] = useState<ProfileGender>(getSavedGender);

  // Keep gender synchronized with Header.tsx.
  useEffect(() => {
    const handleGenderChange = (event: Event) => {
      const customEvent = event as CustomEvent<ProfileGender>;

      if (
        customEvent.detail === 'Male' ||
        customEvent.detail === 'Female'
      ) {
        setGender(customEvent.detail);
      }
    };

    window.addEventListener(
      'profile-gender-change',
      handleGenderChange
    );

    return () => {
      window.removeEventListener(
        'profile-gender-change',
        handleGenderChange
      );
    };
  }, []);

  // Save gender and immediately update Header.tsx.
  const handleGenderChange = (value: ProfileGender) => {
    setGender(value);

    try {
      localStorage.setItem(GENDER_STORAGE_KEY, value);
    } catch (error) {
      console.warn('Unable to save profile gender:', error);
    }

    window.dispatchEvent(
      new CustomEvent<ProfileGender>('profile-gender-change', {
        detail: value,
      })
    );
  };

  const avatarImage =
    gender === 'Female' ? FEMALE_AVATAR : MALE_AVATAR;

  if (!currentUser) return null;

  return (
    <div className="sidebar-card dashboard-surface profile-card profile-popup-card">

      {/* BACK BUTTON */}

      {onClose && (
        <button
          type="button"
          className="profile-back-button"
          onClick={onClose}
          aria-label="Close student profile"
          title="Back to Dashboard"
        >
          <ChevronLeft size={23} />
        </button>
      )}

      {/* PROFILE HEADING */}

      <div className="profile-heading">

        <div className="profile-avatar">
          <img
            key={avatarImage}
            src={avatarImage}
            alt={`${gender} student avatar`}
          />
        </div>

        <div className="profile-user-info">
          <h3>{currentUser.name}</h3>
          <p>{currentUser.email}</p>
        </div>

      </div>

      {/* PROFILE DETAILS */}

      <div className="profile-details">

        <div className="profile-detail-item">
          <div className="profile-detail-icon">
            <GraduationCap size={18} />
          </div>

          <div>
            <span>Account Type</span>
            <strong>{currentUser.role || 'Student'}</strong>
          </div>
        </div>

        <div className="profile-detail-item">
          <div className="profile-detail-icon">
            <Building2 size={18} />
          </div>

          <div>
            <span>Institution</span>
            <strong>
              {currentUser.organization || 'Not specified'}
            </strong>
          </div>
        </div>

        <div className="profile-detail-item">
          <div className="profile-detail-icon">
            <BookOpen size={18} />
          </div>

          <div>
            <span>Learning Track</span>
            <strong>Engineering Drawing</strong>
          </div>
        </div>

      </div>

      {/* GENDER SELECTION */}

      <div className="profile-gender-wrapper">
        <label htmlFor="profile-gender">
          Gender
        </label>

        <select
          id="profile-gender"
          className="profile-gender-select"
          value={gender}
          onChange={(event) =>
            handleGenderChange(
              event.target.value as ProfileGender
            )
          }
        >
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>
      </div>

      {/* LOGOUT */}

      <button
        type="button"
        className="profile-logout-button"
        onClick={onLogout}
      >
        <LogOut size={17} />
        <span>Sign Out</span>
      </button>

    </div>
  );
}