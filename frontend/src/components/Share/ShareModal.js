import React from 'react';
import toast from 'react-hot-toast';
import {
  FaFacebook,
  FaTwitter,
  FaLinkedin,
} from 'react-icons/fa';
import { SiZalo } from 'react-icons/si'; 
import { LuCopy, LuX } from 'react-icons/lu';

// Component Icon Chia Sẻ
const ShareButton = ({ icon, text, onClick }) => (
  <button
    onClick={onClick}
    className="share-modal-icon-button"
    title={text}
  >
    <div className="share-icon-wrapper">{icon}</div>
    <span>{text}</span>
  </button>
);

// Component Modal
export const ShareModal = ({ show, onClose, url, title }) => {
  if (!show) {
    return null;
  }

  const shareUrl = encodeURIComponent(url);
  const shareTitle = encodeURIComponent(title);

  // 1. Logic Sao chép
  const copyToClipboard = () => {
    navigator.clipboard.writeText(url).then(
      () => {
        toast.success('Đã sao chép đường dẫn!');
        onClose(); 
      },
      (err) => {
        toast.error('Không thể sao chép.');
        console.error('Lỗi sao chép: ', err);
      }
    );
  };

  // 2. Logic Chia sẻ Facebook
  const shareFacebook = () => {
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`;
    window.open(fbUrl, '_blank', 'noopener,noreferrer,width=600,height=400');
  };

  // 3. Logic Chia sẻ Zalo
  const shareZalo = () => {
    const zaloUrl = `https://sp.zalo.me/share_inline?url=${shareUrl}&title=${shareTitle}`;
    window.open(zaloUrl, '_blank', 'noopener,noreferrer,width=600,height=700');
  };
  
  // 4. Các mạng xã hội khác
  const shareTwitter = () => {
    const twUrl = `https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`;
    window.open(twUrl, '_blank', 'noopener,noreferrer,width=600,height=400');
  };

  const shareLinkedIn = () => {
    const liUrl = `https://www.linkedin.com/shareArticle?mini=true&url=${shareUrl}&title=${shareTitle}`;
    window.open(liUrl, '_blank', 'noopener,noreferrer,width=600,height=500');
  };


  return (
    <div className="share-modal-overlay" onClick={onClose}>
      <div
        className="share-modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="share-modal-header">
          <h4>Chia sẻ</h4>
          <button className="share-modal-close-btn" onClick={onClose}>
            <LuX size={22} />
          </button>
        </div>

        <div className="share-modal-body">
          <p>Chia sẻ tới</p>
          <div className="share-modal-icons">
            {/* Các icon */}
            <ShareButton
              icon={<FaFacebook size={30} color="#1877F2" />}
              text="Facebook"
              onClick={shareFacebook}
            />
            <ShareButton
              icon={<SiZalo size={30} color="#0068FF" />}
              text="Zalo"
              onClick={shareZalo}
            />
            <ShareButton
              icon={<FaTwitter size={30} color="#1DA1F2" />}
              text="Twitter"
              onClick={shareTwitter}
            />
            <ShareButton
              icon={<FaLinkedin size={30} color="#0A66C2" />}
              text="LinkedIn"
              onClick={shareLinkedIn}
            />
            
            
          </div>

          <p>Hoặc</p>

          <button className="share-modal-copy-link" onClick={copyToClipboard}>
            <span>Sao chép đường dẫn</span>
            <LuCopy size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};