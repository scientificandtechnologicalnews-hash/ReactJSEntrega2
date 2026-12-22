import { useState, useEffect } from 'react'

// 1. CONFIGURACIÓN DE DIFICULTADES
// POR QUE: Permite cumplir con la personalizacion requerida de filas, columnas y minas.
// Organizandolo de forma clara para el usuario.
const DIFICULTADES = {
  facil: { filas: 8, columnas: 8, minas: 10 },
  medio: { filas: 12, columnas: 12, minas: 22 },
  dificil: { filas: 16, columnas: 16, minas: 40 }
}

// 2. MATRIZ DE DIRECCIONES (8 VECINOS ADYACENTES)
// Calcular las mismas adyacentes para cada celda.
// POR QUE:  Precalcula los numeros antes del juego evita tener que buscar vecinas 
// en tiempo real cada vez que revela una casilla.
const DIRECCIONES = [
  [-1, -1], [-1, 0], [-1, 1],
  [ 0, -1],          [ 0, 1],
  [ 1, -1], [ 1, 0], [ 1, 1]
]

// 3. FUNCIÓN PURA: GENERACIÓN INICIAL DEL TABLERO.
// POR QUE: Al estar fuera del componente se ejecuta solo cuando iniciamos o reiniciamos
// una partida, sin sobrecargar los ciclos de renderizado de React.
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

  // Colocar las minas de forma aleatoria unica.
  // POR QUE: Un bucle while asegura que no se coloquen 2 minas en la misma posicion
  // y que se cumpla la cantidad exacta de minas requeridas.
  let minasColocadas = 0
  while (minasColocadas < minas) {
    const fAleatoria = Math.floor(Math.random() * filas)
    const cAleatoria = Math.floor(Math.random() * columnas)

    if (!tablero[fAleatoria][cAleatoria].esMina) {
      tablero[fAleatoria][cAleatoria].esMina = true
      minasColocadas++
    }
  }

  // 2. MATRIZ DE DIRECCIONES (8 VECINOS ADYACENTES) Bis del 2.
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
  // ESTADOS PRINCIPALES DEL JUEGO.
  // POR QUE:  Usamos el nivel de dificultad actual como estado para recalcular el tablero.
  const [nivel, setNivel] = useState('facil')
  const { filas, columnas, minas } = DIFICULTADES[nivel]

  // Estado del tablero con Inicialización Perezosa
  const [tablero, setTablero] = useState(() =>
    crearTableroInicial(filas, columnas, minas)
  )

  // Estados del flujo del juego
  const [estadoJuego, setEstadoJuego] = useState('jugando') // 'jugando', 'ganado', 'perdido'
  const [tiempo, setTiempo] = useState(0)

  // Inicialización perezosa de localStorage para el récord inicial
  const [mejorTiempo, setMejorTiempo] = useState(() => {
    const guardado = window.localStorage.getItem(`mejorTiempo_buscaminas_${nivel}`)
    return guardado ? parseInt(guardado, 10) : null
  })

  // 4. ÚNICO EFECTO: TEMPORIZADOR CON CLEANUP
  // Sincroniza únicamente la cuenta de segundos en tiempo real [1, 4].
  useEffect(() => {
    let intervalo = null

    if (estadoJuego === 'jugando') {
      intervalo = setInterval(() => {
        setTiempo((prev) => prev + 1)
      }, 1000)
    } else {
      clearInterval(intervalo)
    }

    return () => clearInterval(intervalo)
  }, [estadoJuego])

  // 5. CÁLCULO DERIVADO DE MINAS Y BANDERAS RESTANTES
  const banderasColocadas = tablero.reduce(
    (accFila, fila) => accFila + fila.filter((celda) => celda.bandera).length,
    0
  )
  const minasRestantes = minas - banderasColocadas

  // Cambiar nivel o reiniciar la partida
  const manejarCambioDificultad = (nuevaDificultad) => {
    setNivel(nuevaDificultad)
    const config = DIFICULTADES[nuevaDificultad]
    setTablero(crearTableroInicial(config.filas, config.columnas, config.minas))
    setEstadoJuego('jugando')
    setTiempo(0)

    // Cargar récord guardado correspondiente al nuevo nivel seleccionado [5]
    const recordGuardado = window.localStorage.getItem(`mejorTiempo_buscaminas_${nuevaDificultad}`)
    setMejorTiempo(recordGuardado ? parseInt(recordGuardado, 10) : null)
  }

  // Algoritmo recursivo de expansión (Flood Fill)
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

  // Comprobar condición de victoria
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

  // 6. MANEJADOR DE CLIC IZQUIERDO (EVENT HANDLER)
  const manejarClicIzquierdo = (f, c) => {
    if (estadoJuego !== 'jugando' || tablero[f][c].revelada || tablero[f][c].bandera) {
      return
    }

    const nuevoTablero = tablero.map((fila) =>
      fila.map((celda) => ({ ...celda }))
    )

    // Si hace clic en mina -> Game Over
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

    // Revelar casilla
    revelarRecursivo(nuevoTablero, f, c)

    // C. COMPROBAR VICTORIA Y ACTUALIZAR RÉCORD EN EL EVENTO
    if (comprobarVictoria(nuevoTablero)) {
      setEstadoJuego('ganado')

      // Al ganar, comprobamos y guardamos el mejor tiempo directamente aquí
      const recordActual = window.localStorage.getItem(`mejorTiempo_buscaminas_${nivel}`)
      const recordNum = recordActual ? parseInt(recordActual, 10) : null

      if (recordNum === null || tiempo < recordNum) {
        window.localStorage.setItem(`mejorTiempo_buscaminas_${nivel}`, tiempo.toString())
        setMejorTiempo(tiempo)
      }
    }

    setTablero(nuevoTablero)
  }

  // Manejador de clic derecho (Bandera)
  const manejarClicDerecho = (e, f, c) => {
    e.preventDefault()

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

      {/* Selector de Nivel */}
      <div style={{ marginBottom: '15px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
        <button onClick={() => manejarCambioDificultad('facil')}>Fácil (8x8)</button>
        <button onClick={() => manejarCambioDificultad('medio')}>Medio (12x12)</button>
        <button onClick={() => manejarCambioDificultad('dificil')}>Difícil (16x16)</button>
      </div>

      {/* Panel Informativo */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-around',
          maxWidth: '400px',
          margin: '0 auto 15px auto',
          padding: '10px',
          backgroundColor: '#f0f0f0',
          borderRadius: '8px',
          fontWeight: 'bold'
        }}
      >
        <span>💣 Minas Restantes: {minasRestantes}</span>
        <span>⏱️ Tiempo: {tiempo}s</span>
        <span>🏆 Récord: {mejorTiempo !== null ? `${mejorTiempo}s` : '---'}</span>
      </div>

      {/* Mensajes de Resultado */}
      {estadoJuego === 'perdido' && (
        <h2 style={{ color: '#e74c3c' }}>💥 ¡Game Over! Has detonado una mina.</h2>
      )}
      {estadoJuego === 'ganado' && (
        <h2 style={{ color: '#2ecc71' }}>🎉 ¡Felicidades! Has completado el juego en {tiempo} segundos.</h2>
      )}

      {/* Cuadrícula del Tablero */}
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

      <div style={{ marginTop: '20px' }}>
        <button onClick={() => manejarCambioDificultad(nivel)}>Reiniciar Partida</button>
      </div>
    </div>
  )
}

