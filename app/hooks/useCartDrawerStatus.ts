import { useCallback, useEffect, useState } from 'react';

export function useCartDrawerStatus(shopify: any) {
  const [status, setStatus] = useState<{
    loading: boolean;
    active: boolean;
    found: boolean;
  }>({ loading: true, active: false, found: false });

  const fetchStatus = useCallback(async () => {
    try {
      setStatus((s) => ({ ...s, loading: true }));

      const extensions = await shopify.app.extensions();
      console.log("extensions", extensions);
      const themeExtensions = extensions.filter((ext: any) => ext.type === "theme_app_extension");
      console.log("themeExtensions", themeExtensions);
      let cartDrawerExt = false;
      themeExtensions.forEach((ext: any) => {
        ext.activations.forEach((activation: any) => {
          if (activation.handle === 'cart-drawer') {
            cartDrawerExt = activation.status === 'active';
          }
        });
      });
      console.log("cartDrawerExt", cartDrawerExt);
      if (!cartDrawerExt) {
        setStatus({ loading: false, active: false, found: false });
        return;
      }

      setStatus({ loading: false, active: cartDrawerExt, found: true });
    } catch (e) {
      console.error('Error fetching extensions', e);
      setStatus({ loading: false, active: false, found: false });
    }
  }, [shopify]);

  useEffect(() => {
    fetchStatus();

    const onFocus = () => fetchStatus();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') fetchStatus();
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [fetchStatus]);

  return { status, refresh: fetchStatus };
}