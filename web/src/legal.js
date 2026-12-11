import './styles.css';
// Páginas legales: solo estilos y año dinámico (sin motion ni 3D).
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
