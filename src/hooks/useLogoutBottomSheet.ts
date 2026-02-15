import { useState, useCallback } from 'react';

interface UseLogoutBottomSheetReturn {
    isVisible: boolean;
    showLogoutSheet: () => void;
    hideLogoutSheet: () => void;
    handleLogout: () => void;
    handleKeepLoggedIn: () => void;
}

export const useLogoutBottomSheet = (
    onLogoutConfirm: () => void
): UseLogoutBottomSheetReturn => {
    const [isVisible, setIsVisible] = useState(false);

    const showLogoutSheet = useCallback(() => {
        setIsVisible(true);
    }, []);

    const hideLogoutSheet = useCallback(() => {
        setIsVisible(false);
    }, []);

    const handleLogout = useCallback(() => {
        hideLogoutSheet();
        // Small delay to let the animation complete
        setTimeout(() => {
            onLogoutConfirm();
        }, 250);
    }, [hideLogoutSheet, onLogoutConfirm]);

    const handleKeepLoggedIn = useCallback(() => {
        hideLogoutSheet();
    }, [hideLogoutSheet]);

    return {
        isVisible,
        showLogoutSheet,
        hideLogoutSheet,
        handleLogout,
        handleKeepLoggedIn,
    };
};

export default useLogoutBottomSheet;
