import { useState } from 'react'

// 1. DIFICULTADES CONFIGURABLES
const DIFICULTADES = {
  facil: { filas: 8, columnas: 8, minas: 10 },
  medio: { filas: 12, columnas: 12, minas: 22 },
  dificil: { filas: 16, columnas: 16, minas: 40 }
}

// 2. MATRIZ DE DIRECCIONES (8 VECINOS)
const DIRECCIONES = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [6],
  [1, -1],  [6]
]

// 3. FUNCIÓN PURA DE GENERACIÓN DEL TABLERO
const crearTableroInicial = (filas, columnas, minas) => {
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

  let minasColocadas = 0
  while (minasColocadas < minas) {
    const fAleatoria = Math.floor(Math.random() * filas)
    const cAleatoria = Math.floor(Math.random() * columnas)

    if (!tablero[fAleatoria][cAleatoria].esMina) {
      tablero[fAleatoria][cAleatoria].esMina = true
      minasColocadas++
    }
  }

  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < columnas; c++) {
      if (tablero[f][c].esMina) continue

      let conteo = 0
      DIRECCIONES.forEach(([df, dc]) => {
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
  const [nivel, setNivel] = useState('facil')
  const { filas, columnas, minas } = DIFICULTADES[nivel]

  // Lazy Initialization: solo ejecuta la función 1 vez al montar
  const [tablero, setTablero] = useState(() =>
    crearTableroInicial(filas, columnas, minas)
  )

  // Estado para el control de flujo: 'jugando', 'ganado', 'perdido'
  const [estadoJuego, setEstadoJuego] = useState('jugando')

  const manejarCambioDificultad = (nuevaDificultad) => {
    setNivel(nuevaDificultad)
    const config = DIFICULTADES[nuevaDificultad]
    setTablero(crearTableroInicial(config.filas, config.columnas, config.minas))
    setEstadoJuego('jugando')
  }

  // ALGORITMO RECURSIVO (Flood Fill) para despejar casillas vacías automáticamente
  const revelarRecursivo = (matriz, f, c) => {
    if (
      f < 0 || f >= filas ||
      c < 0 || c >= columnas ||
      matriz[f][c].revelada ||
      matriz[f][c].bandera
    ) {
      return
    }

    matriz[f][c].revelada = true

    if (matriz[f][c].minasAlrededor === 0 && !matriz[f][c].esMina) {
      DIRECCIONES.forEach(([df, dc]) => {
        revelarRecursivo(matriz, f + df, c + dc)
      })
    }
  }

  const comprobarVictoria = (matriz) => {
    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < columnas; c++) {
        const celda = matriz[f][c]
        if (!celda.esMina && !celda.revelada) {
          return false
        }
      }
    }
    return true
  }

  const manejarClicIzquierdo = (f, c) => {
    if (estadoJuego !== 'jugando' || tablero[f][c].revelada || tablero[f][c].bandera) {
      return
    }

    // Clonación inmutable de matriz 2D
    const nuevoTablero = tablero.map((fila) =>
      fila.map((celda) => ({ ...celda }))
    )

    if (nuevoTablero[f][c].esMina) {
      nuevoTablero.forEach((fila) =>
        fila.forEach((celda) => {
          if (celda.esMina) celda.revelada = true
        })
      )
      setTablero(nuevoTablero)
      setEstadoJuego('perdido')
      return
    }

    revelarRecursivo(nuevoTablero, f, c)

    if (comprobarVictoria(nuevoTablero)) {
      setEstadoJuego('ganado')
    }

    setTablero(nuevoTablero)
  }

  const manejarClicDerecho = (e, f, c) => {
    e.preventDefault() // Cancela el menú secundario contextual del navegador

    if (estadoJuego !== 'jugando' || tablero[f][c].revelada) {
      return
    }

    const nuevoTablero = tablero.map((fila) =>
      fila.map((celda) => ({ ...celda }))
    )

    nuevoTablero[f][c].bandera = !nuevoTablero[f][c].bandera
    setTablero(nuevoTablero)
  }

  return (
    <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h1>💣 Buscaminas React</h1>

      <div style={{ marginBottom: '15px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
        <button onClick={() => manejarCambioDificultad('facil')}>Fácil (8x8)</button>
        <button onClick={() => manejarCambioDificultad('medio')}>Medio (12x12)</button>
        <button onClick={() => manejarCambioDificultad('dificil')}>Difícil (16x16)</button>
      </div>

      {estadoJuego === 'perdido' && (
        <h2 style={{ color: 'red' }}>💥 ¡Game Over! Has detonado una mina.</h2>
      )}
      {estadoJuego === 'ganado' && (
        <h2 style={{ color: 'green' }}>🎉 ¡Enhorabuena! Has despejado el tablero.</h2>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columnas}, 35px)`,
          gap: '4px',
          justifyContent: 'center',
          marginTop: '15px'
        }}
      >
        {tablero.map((fila, fIndex) =>
          fila.map((celda, cIndex) => {
            let contenido = ''
            if (celda.revelada) {
              if (celda.esMina) {
                contenido = '💣'
              } else if (celda.minasAlrededor > 0) {
                contenido = celda.minasAlrededor
              }
            } else if (celda.bandera) {
              contenido = '🚩'
            }

            return (
              <button
                key={`${fIndex}-${cIndex}`}
                onClick={() => manejarClicIzquierdo(fIndex, cIndex)}
                onContextMenu={(e) => manejarClicDerecho(e, fIndex, cIndex)}
                style={{
                  width: '35px',
                  height: '35px',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  backgroundColor: celda.revelada
                    ? celda.esMina
                      ? '#ff4d4d'
                      : '#e0e0e0'
                    : '#3498db',
                  color: celda.revelada ? '#000' : '#fff',
                  border: '1px solid #ccc',
                  cursor: celda.revelada ? 'default' : 'pointer'
                }}
              >
                {contenido}
              </button>
            )
          })
        )}
      </div>

      <div style={{ marginTop: '15px' }}>
        <button onClick={() => manejarCambioDificultad(nivel)}>Reiniciar Partida</button>
      </div>
    </div>
  )
}

