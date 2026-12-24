// Vaul from esm.sh, used for every bottom sheet. openSheet(label, html, onClick) calls this.
// Loaded with import() rather than as a module file, so it also works when the page is opened straight from disk.
(async () => {
  const [{ default: React }, { createRoot }, { Drawer }] = await Promise.all([
    import('react'),
    import('react-dom/client'),
    import('vaul'),
  ]);
  const h = React.createElement;
  window.vaulSheet = (label, inner, onClick) => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    let setOpenRef;
    const done = () =>
      setTimeout(() => {
        root.unmount();
        host.remove();
      }, 50);
    function Sheet() {
      const [open, setOpen] = React.useState(true);
      setOpenRef = setOpen;
      return h(
        Drawer.Root,
        {
          open,
          onOpenChange: setOpen,
          shouldScaleBackground: true,
          onAnimationEnd: (o) => {
            if (!o) done();
          },
        },
        h(
          Drawer.Portal,
          null,
          h(Drawer.Overlay, { className: 'vaul-overlay' }),
          h(
            Drawer.Content,
            { className: 'vaul-content', 'aria-describedby': undefined },
            h(Drawer.Handle, null),
            h(Drawer.Title, { className: 'sr-only' }, label),
            h('div', {
              className: 'vaul-body',
              dangerouslySetInnerHTML: { __html: inner },
              onClick: (e) => onClick?.(e.nativeEvent, () => setOpenRef(false)),
            }),
          ),
        ),
      );
    }
    root.render(h(Sheet));
    return () => setOpenRef?.(false);
  };
})();
