import { useState } from 'react'
import { StatusBar } from 'expo-status-bar'
import HomeScreen from './src/screens/HomeScreen'
import MainGameScreen from './src/screens/MainGameScreen'

export default function App() {
  const [screen, setScreen] = useState<'home' | 'game'>('home')

  return (
    <>
      <StatusBar style="light" hidden />
      {screen === 'home' ? (
        <HomeScreen onStartGame={() => setScreen('game')} />
      ) : (
        <MainGameScreen onBackToHome={() => setScreen('home')} />
      )}
    </>
  )
}
