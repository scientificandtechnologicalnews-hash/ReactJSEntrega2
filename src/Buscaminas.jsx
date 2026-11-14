import { useState } from 'react'

// 1. DIFICULTADES CONFIGURABLES
// ¿POR QUÉ?: Organizar las configuraciones en un objeto estático evita duplicar código 
// y facilita añadir más niveles en el futuro de forma escalable [9].
const DIFICULTADES = {
  facil: { filas: 8, columnas: 8, minas: 10 },
  medio: { filas: 12, columnas: 12, minas: 22 },
  dificil: { filas: 16, columnas: 16, minas: 40 }
}

// 2. FUNCIÓN PURA DE GENERACIÓN DEL TABLERO
// ¿POR QUÉ?: Extraer la lógica matemática fuera del componente React garantiza que sea
// código puramente JavaScript. Esto evita que se vuelva a calcular en cada ciclo de
// renderizado de React y hace que la función sea totalmente testeable y reutilizable [10, 11].
const crearTableroInicial = (filas, columnas, minas) => {
  // A. Construcción de la matriz vacía de celdas
  // ¿POR QUÉ OBJETOS?: Cada casilla posee múltiples propiedades dinámicas (revelada, bandera, esMina).
  // Representar cada celda como un objeto facilita la lectura y actualización declarativa.
  const tablero = []
  for (let f = 0; f < filas; f++) {
    const fila = []
    for (let c = 0; c < columnas; c++) {
      fila.push({
        fila: f,
        columna: c,
        esMina: false,
        revelada: false,
        bandera: false,
        minasAlrededor: 0
      })
    }
    tablero.push(fila)
  }

  // B. Distribución aleatoria de minas sin duplicados
  // ¿POR QUÉ WHILE?: Garantiza que si la coordenada aleatoria ya tiene una mina, 
  // la vuelta del bucle se repite hasta colocar la cantidad exacta solicitada [8].
  let minasColocadas = 0
  while (minasColocadas < minas) {
    const fAleatoria = Math.floor(Math.random() * filas)
    const cAleatoria = Math.floor(Math.random() * columnas)

    if (!tablero[fAleatoria][cAleatoria].esMina) {
      tablero[fAleatoria][cAleatoria].esMina = true
      minasColocadas++
    }
  }

  // C. Precalculado de minas adyacentes
  // ¿POR QUÉ PRECALCULAR?: Si calculáramos las minas vecinas en caliente en cada clic, 
  // ralentizaríamos la respuesta visual. Al calcularlas al crear el tablero, el juego responde al instante [12].
  const direcciones = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [13],
    [1, -1],  [13]
  ]

  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < columnas; c++) {
      if (tablero[f][c].esMina) continue

      let conteo = 0
      direcciones.forEach(([df, dc]) => {
        const nf = f + df
        const nc = c + dc
        if (nf >= 0 && nf < filas && nc >= 0 && nc < columnas) {
          if (tablero[nf][nc].esMina) conteo++
        }
      })
      tablero[f][c].minasAlrededor = conteo
    }
  }

  return tablero
}

export const Buscaminas = () => {
  // 3. ESTADOS DEL COMPONENTE
  const [nivel, setNivel] = useState('facil')
  const { filas, columnas, minas } = DIFICULTADES[nivel]

  // ¿POR QUÉ LAZY INITIALIZATION? (Inicialización Perezosa):
  // Pasar una función anónima `() => crearTableroInicial(...)` dentro de useState
  // le indica a React que ejecute la creación del tablero SOLAMENTE una vez al montar el componente,
  // ignorando ese cálculo en renderizados posteriores por cambios de estado [14-16].
  const [tablero, setTablero] = useState(() =>
    crearTableroInicial(filas, columnas, minas)
  )

  // Cambiar dificultad y resetear juego
  const manejarCambioDificultad = (nuevaDificultad) => {
    setNivel(nuevaDificultad)
    const config = DIFICULTADES[nuevaDificultad]
    setTablero(crearTableroInicial(config.filas, config.columnas, config.minas))
  }

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h1>💣 Buscaminas React</h1>

      {/* Menú de selección de Dificultad */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
        <button onClick={() => manejarCambioDificultad('facil')}>Fácil (8x8)</button>
        <button onClick={() => manejarCambioDificultad('medio')}>Medio (12x12)</button>
        <button onClick={() => manejarCambioDificultad('dificil')}>Difícil (16x16)</button>
      </div>

      {/* Grid del Tablero */}
      {/* ¿POR QUÉ CSS GRID DINÁMICO?: Usamos `gridTemplateColumns` ajustado con `repeat(${columnas}, 35px)` 
          para que la interfaz dibuje automáticamente las columnas exactas según la dificultad elegida. */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columnas}, 35px)`,
          gap: '4px',
          justifyContent: 'center'
        }}
      >
        {tablero.map((fila, fIndex) =>
          fila.map((celda, cIndex) => (
            <button
              // ¿POR QUÉ KEY ÚNICA?: React requiere un identificador estático único para saber qué
              // elemento exacto actualizar en el Virtual DOM [17, 18].
              key={`${fIndex}-${cIndex}`}
              style={{
                width: '35px',
                height: '35px',
                fontWeight: 'bold',
                backgroundColor: celda.revelada ? '#e0e0e0' : '#3498db',
                color: celda.revelada ? '#000' : '#fff',
                border: '1px solid #ccc',
                cursor: 'pointer'
              }}
            >
              {/* Revelado temporal en fase de desarrollo para verificar la generación aleatoria */}
              {celda.esMina ? '💣' : celda.minasAlrededor > 0 ? celda.minasAlrededor : ''}
            </button>
          ))
        )}
      </div>
    </div>
  )
}

