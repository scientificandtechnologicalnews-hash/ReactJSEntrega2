# 💣 Buscaminas Pro (React + Vite)

Una versión moderna e interactiva del clásico juego del **Buscaminas (Minesweeper)** desarrollada en **React.js**. El proyecto incluye la colocación de banderas mediante clic derecho, algoritmo recursivo de expansión (*Flood Fill*), selección de niveles de dificultad, cronómetro en tiempo real y persistencia del mejor tiempo registrado en el navegador.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![GitHub Pages]([suspicious link removed])

---

## 🚀 Características Principales

* **🎮 Tres Niveles de Dificultad:** 
  * **Fácil:** 8x8 (10 minas)
  * **Medio:** 12x12 (22 minas)
  * **Difícil:** 16x16 (40 minas)
* **⚡ Algoritmo Recursivo (*Flood Fill*):** Al pulsar sobre una casilla vacía sin minas adyacentes (número `0`), se despejan automáticamente todas las áreas contiguas seguras hasta encontrar bordes numéricos.
* **🚩 Marcado de Banderas:** Uso de `onContextMenu` con `e.preventDefault()` para colocar o quitar banderas con clic derecho sin abrir el menú contextual del navegador.
* **🧠 Inmutabilidad Estricta de Matrices 2D:** Actualización segura del estado en React clonando profundamente las filas (`.map(fila => fila.map(...))`) para una correcta reconciliación del Virtual DOM.
* **⏱️ Temporizador & Contador en Tiempo Real:** Gestión de efectos secundarios mediante `useEffect` con función de limpieza (`clearInterval`) para prevenir fugas de memoria (*memory leaks*).
* **🏆 Persistencia del Récord (LocalStorage):** Guardado automático de la mejor marca de tiempo por cada nivel de dificultad mediante inicialización perezosa (`useState(() => ...)`).

---

## 🛠️ Tecnologías Utilizadas

* **Frontend:** React 18 / 19, JSX
* **Build Tool:** Vite + SWC
* **Estilos:** CSS Grid nativo dinámico y Flexbox
* **Persistencia:** Browser `localStorage` API
* **Control de Versiones y Despliegue:** Git, GitHub & GitHub Pages (`gh-pages`)

---

## 💻 Instalación y Ejecución Local

Para clonar y ejecutar este proyecto localmente en tu equipo:

1. **Clonar el repositorio:**
   ```bash
   git clone [suspicious link removed]