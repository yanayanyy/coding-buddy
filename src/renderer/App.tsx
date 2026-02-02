import { useState, useEffect } from 'react';
import { Canvas2DPet } from './components/Canvas2DPet';
import { PetState } from '../shared/types/state.types';
import { CharacterConfig } from '../shared/types/character.types';

export default function App() {
  const [logs, setLogs] = useState<string[]>([]);
  const [characterConfig, setCharacterConfig] = useState<CharacterConfig | null>(null);
  const [currentState, setCurrentState] = useState<PetState>(PetState.IDLE);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = '[' + timestamp + '] ' + message;
    setLogs(prev => [...prev, logEntry]);
    console.log(message);
  };

  useEffect(() => {
    addLog('App 组件已挂载');
  }, []);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        addLog('开始加载角色配置...');
        const response = await fetch('/characters/frieren/config.json');

        if (!response.ok) {
          throw new Error('HTTP ' + response.status);
        }

        const config: CharacterConfig = await response.json();
        config.spriteSheet.file = '/characters/frieren/' + config.spriteSheet.file;

        addLog('配置加载成功: ' + config.meta.name);
        addLog('文件: ' + config.spriteSheet.file);
        addLog('尺寸: ' + config.spriteSheet.width + 'x' + config.spriteSheet.height);

        setCharacterConfig(config);
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        addLog('配置加载失败: ' + errorMsg);
      }
    };

    loadConfig();
  }, []);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '15px',
      padding: '15px',
      height: '100vh',
      backgroundColor: '#f5f5f5',
      overflow: 'auto'
    }}>
      <h2 style={{ margin: 0, color: '#333' }}>CodingBuddy - Canvas 2D 渲染</h2>

      <div style={{
        width: '100%',
        maxWidth: '600px',
        padding: '12px',
        backgroundColor: '#1e1e1e',
        borderRadius: '8px',
        color: '#00ff00',
        fontFamily: 'monospace',
        fontSize: '11px',
        maxHeight: '150px',
        overflow: 'auto'
      }}>
        <div style={{ marginBottom: '8px', color: '#ffffff', fontWeight: 'bold' }}>
          日志:
        </div>
        {logs.length === 0 ? (
          <div style={{ color: '#888' }}>等待日志...</div>
        ) : (
          logs.map((log, index) => (
            <div key={index} style={{ marginBottom: '2px' }}>
              {log}
            </div>
          ))
        )}
      </div>

      {characterConfig ? (
        <>
          <div style={{ fontSize: '14px', color: '#666' }}>
            当前状态: <strong style={{ color: '#4CAF50' }}>{PetState[currentState]}</strong>
          </div>

          <div style={{
            padding: '20px',
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <Canvas2DPet
              state={currentState}
              character={characterConfig}
              width={250}
              height={250}
            />
          </div>

          <div style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
            justifyContent: 'center'
          }}>
            {Object.entries(PetState)
              .filter(([key, value]) => typeof value === 'number')
              .map(([key, value]) => (
                <button
                  key={key}
                  onClick={() => {
                    setCurrentState(value as PetState);
                    addLog('切换状态: ' + key);
                  }}
                  style={{
                    padding: '6px 12px',
                    border: 'none',
                    borderRadius: '6px',
                    backgroundColor: currentState === value ? '#4CAF50' : '#e0e0e0',
                    color: currentState === value ? 'white' : '#333',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: currentState === value ? 'bold' : 'normal',
                  }}
                >
                  {key}
                </button>
              ))}
          </div>
        </>
      ) : (
        <div style={{
          padding: '20px',
          backgroundColor: '#fff3cd',
          borderRadius: '8px',
          fontSize: '14px',
          color: '#856404'
        }}>
          加载角色配置中...
        </div>
      )}

      <div style={{
        marginTop: 'auto',
        padding: '12px',
        backgroundColor: '#e3f2fd',
        borderRadius: '6px',
        fontSize: '12px',
        color: '#1976d2'
      }}>
        提示: 打开开发者工具（Cmd+Option+I）查看更多日志
      </div>
    </div>
  );
}
