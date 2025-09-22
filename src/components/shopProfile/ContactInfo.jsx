'use client';

import React from 'react';

import styles from './shopProfile.module.scss';

export default function ContactInfo({
  seller = {},
  showContacts,
  showMoreContacts,
  setShowContacts,
  setShowMoreContacts,
}) {
  if (!showContacts) {
    return (
      <div className={styles.contactActions}>
        <button type="button" className={styles.hideBtn} onClick={() => setShowContacts(true)}>
          Показать
        </button>
      </div>
    );
  }

  const contact = {
    address: seller.address || 'Нет информации',
    sellerName: seller.name || 'Нет информации',
    shopName: seller.storeName || seller.shopName || 'Нет информации',
    phone: seller.phone || 'Нет информации',
    tiktok: seller.tiktok || 'Нет информации',
    telegram: seller.telegram || 'Нет информации',
    instagram: seller.instagram || 'Нет информации',
    whatsapp: seller.whatsapp || 'Нет информации',
  };

  return (
    <>
      <div className={styles.contactInfo}>
        <div className={styles.contactLeft}>
          <div className={styles.contactItem}>
            <span className={styles.contactLabel}>📍 Адрес</span>
            <span className={styles.contactValue}>{contact.address}</span>
          </div>
          <div className={styles.contactItem}>
            <span className={styles.contactLabel}>👤 Продавец</span>
            <span className={styles.contactValue}>{contact.sellerName}</span>
          </div>

          {showMoreContacts && (
            <>
              <div className={styles.contactItem}>
                <span className={styles.contactLabel}>🎵 TikTok</span>
                <span className={styles.contactValue}>{contact.tiktok}</span>
              </div>
              <div className={styles.contactItem}>
                <span className={styles.contactLabel}>🟢 WhatsApp</span>
                <span className={styles.contactValue}>{contact.whatsapp}</span>
              </div>
            </>
          )}
        </div>

        <div className={styles.contactRight}>
          <div className={styles.contactItem}>
            <span className={styles.contactLabel}>🏪 Магазин</span>
            <span className={styles.contactValue}>{contact.shopName}</span>
          </div>
          <div className={styles.contactItem}>
            <span className={styles.contactLabel}>📞 Телефон</span>
            <span className={styles.contactValue}>{contact.phone}</span>
          </div>

          {showMoreContacts && (
            <>
              <div className={styles.contactItem}>
                <span className={styles.contactLabel}>✈️ Telegram</span>
                <span className={styles.contactValue}>{contact.telegram}</span>
              </div>
              <div className={styles.contactItem}>
                <span className={styles.contactLabel}>📷 Instagram</span>
                <span className={styles.contactValue}>{contact.instagram}</span>
              </div>
            </>
          )}
        </div>
      </div>

      <div className={styles.contactActions}>
        <button type="button" className={styles.hideBtn} onClick={() => setShowContacts(false)}>
          Скрыть
        </button>
        <button
          type="button"
          className={styles.showMoreBtn}
          onClick={() => setShowMoreContacts(v => !v)}
        >
          {showMoreContacts ? 'Показать меньше' : 'Показать больше'}
        </button>
      </div>
    </>
  );
}
