import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function useTelegram() {
  const navigate = useNavigate();
  const tg = window.Telegram?.WebApp;

  const showMainButton = useCallback(
    (text: string, onClick: () => void) => {
      if (!tg) return;

      tg.MainButton.setText(text);
      tg.MainButton.setParams({
        color: '#C47A5A',
        text_color: '#FFFFFF',
      });
      tg.MainButton.onClick(onClick);
      tg.MainButton.show();
      tg.MainButton.enable();
    },
    [tg]
  );

  const hideMainButton = useCallback(() => {
    if (!tg) return;
    tg.MainButton.hide();
  }, [tg]);

  const showBackButton = useCallback(
    (onClick?: () => void) => {
      if (!tg) return;

      const handler = onClick || (() => navigate(-1));
      tg.BackButton.onClick(handler);
      tg.BackButton.show();
    },
    [tg, navigate]
  );

  const hideBackButton = useCallback(() => {
    if (!tg) return;
    tg.BackButton.hide();
  }, [tg]);

  const hapticFeedback = useCallback(
    (type: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft' = 'light') => {
      tg?.HapticFeedback?.impactOccurred(type);
    },
    [tg]
  );

  const hapticNotification = useCallback(
    (type: 'error' | 'success' | 'warning') => {
      tg?.HapticFeedback?.notificationOccurred(type);
    },
    [tg]
  );

  const showPopup = useCallback(
    (
      title: string,
      message: string,
      buttons?: Array<{ type?: string; text?: string; id?: string }>
    ): Promise<string> => {
      return new Promise((resolve) => {
        if (!tg) {
          resolve('ok');
          return;
        }

        tg.showPopup(
          {
            title,
            message,
            buttons: buttons || [{ type: 'ok', text: 'OK' }],
          },
          (buttonId) => resolve(buttonId || 'ok')
        );
      });
    },
    [tg]
  );

  const showAlert = useCallback(
    (message: string): Promise<void> => {
      return new Promise((resolve) => {
        if (!tg) {
          alert(message);
          resolve();
          return;
        }

        tg.showAlert(message, () => resolve());
      });
    },
    [tg]
  );

  const showConfirm = useCallback(
    (message: string): Promise<boolean> => {
      return new Promise((resolve) => {
        if (!tg) {
          resolve(window.confirm(message));
          return;
        }

        tg.showConfirm(message, (confirmed) => resolve(confirmed));
      });
    },
    [tg]
  );

  const close = useCallback(() => {
    tg?.close();
  }, [tg]);

  return {
    tg,
    isAvailable: !!tg,
    user: tg?.initDataUnsafe?.user,
    colorScheme: tg?.colorScheme || 'dark',
    showMainButton,
    hideMainButton,
    showBackButton,
    hideBackButton,
    hapticFeedback,
    hapticNotification,
    showPopup,
    showAlert,
    showConfirm,
    close,
  };
}

export function useBackButton(enabled = true, onBack?: () => void) {
  const { showBackButton, hideBackButton } = useTelegram();

  useEffect(() => {
    if (enabled) {
      showBackButton(onBack);
    }
    return () => {
      hideBackButton();
    };
  }, [enabled, onBack, showBackButton, hideBackButton]);
}

export function useMainButton(
  text: string,
  onClick: () => void,
  enabled = true
) {
  const { showMainButton, hideMainButton } = useTelegram();

  useEffect(() => {
    if (enabled && text) {
      showMainButton(text, onClick);
    }
    return () => {
      hideMainButton();
    };
  }, [text, onClick, enabled, showMainButton, hideMainButton]);
}
