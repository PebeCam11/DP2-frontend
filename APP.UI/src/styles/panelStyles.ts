export const panelStyles = {
  panel: {
    position: "fixed",
    top: 50,
    right: 0,
    bottom: 0,
    width: 0,
    backgroundColor: "#fff",
    boxShadow: "2px 0 6px rgba(0, 0, 0, 0.3)",
    zIndex: 4999,
    transition: "width 0.3s ease-in-out",
    padding: 0
  } as const,
  panelOpen: {
    width: 400,
    padding: 1,
    paddingTop: 3
  } as const,
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    zIndex: 998,
  } as const,
};