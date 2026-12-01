'use client';

import { useEffect, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useUIStore } from '@/stores/ui-store';

export interface ModalProps {
  children?: ReactNode;
  onClose?: () => void;
  closable?: boolean;
  className?: string;
  level?: 'default' | 'l2';
}

export function Modal({ children, onClose, closable = true, className = '', level = 'default' }: ModalProps) {
  const { modal, closeModal } = useUIStore();
  const isClosable = modal?.closable ?? closable;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && isClosable) {
      closeModal();
      onClose?.();
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isClosable) {
      closeModal();
      onClose?.();
    }
  };

  useEffect(() => {
    if (!modal?.isOpen) return;
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isClosable, modal?.isOpen, onClose, closeModal]);

  if (!modal?.isOpen) return null;

  const modalContent = (
    <div className="overlay show" onClick={handleOverlayClick}>
      <div className={`modal ${level === 'l2' ? 'l2' : ''} ${className}`}>
        {children ?? modal?.content}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

export function useModal() {
  const { openModal, closeModal } = useUIStore();

  return {
    open: (content: ReactNode, closable?: boolean) => openModal(content, closable),
    close: closeModal,
  };
}