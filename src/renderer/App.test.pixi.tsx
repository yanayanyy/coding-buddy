import { useState, useEffect } from 'react';
import { PixiPetCanvas } from './components/PixiPetCanvas';
import { PetState } from '../shared/types/state.types';
import { CharacterConfig } from '../shared/types/character.types';

/**
 * PixiJS 测试版 App 组件
 *
 * 用于测试 PixiJS 迁移的功能
 */
export default function PixiTestApp() {
  const [characterConfig, setCharacterConfig] = useState<CharacterConfig | null>(null);
  const [currentState, setCurrentState] = useState<PetState>(PetState.IDLE);
  const [configLoaded, setConfigLoaded] = useState(false);

  // 加载角色配置
  useEffect(() => {
    const loadConfig = async () => {
      try {
        console.log('[PixiTestApp] 加载角色配置...');

        const response = await fetch('/characters/default-pet/config.json');
        const config: CharacterConfig = await response.json();

        // 修正文件路径
        config.spriteSheet.file = '/characters/default-pet/' + config.spriteSheet.file;

        console.log('[PixiTestApp] 角色配置加载成功:', config);
        setCharacterConfig(config);
        setConfigLoaded(true);
      } catch (error) {
        console.error('[PixiTestApp] 加载配置失败:', error);
      }
    };

    loadConfig();
  }, []);

  if (!configLoaded || !characterConfig) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        fontSize: '14px',
        color: '#666'
      }}>
        加载角色配置中...
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '20px',
      padding: '20px',
      height: '100vh',
      backgroundColor: '#f5f5f5'
    }}>
      {/* 标题 */}
      <h2 style={{ margin: 0, color: '#333' }}>
        PixiJS 迁移测试
      </h2>

      {/* 状态显示 */}
      <div style={{ fontSize: '14px', color: '#666' }}>
        当前状态: <strong>{PetState[currentState]}</strong>
      </div>

      {/* 画布 */}
      <div style={{
        padding: '20px',
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <PixiPetCanvas
          state={currentState}
          character={characterConfig}
          width={256}
          height={256}
        />
      </div>

      {/* 状态切换按钮 */}
      <div style={{
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
        justifyContent: 'center',
        maxWidth: '500px'
      }}>
        {Object.entries(PetState)
          .filter(([key, value]) => typeof value === 'number')
          .map(([key, value]) => (
            <button
              key={key}
              onClick={() => setCurrentState(value as PetState)}
              style={{
                padding: '8px 16px',
                border: 'none',
                borderRadius: '6px',
                backgroundColor: currentState === value ? '#4CAF50' : '#e0e0e0',
                color: currentState === value ? 'white' : '#333',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: currentState === value ? 'bold' : 'normal',
                transition: 'all 0.2s'
              }}
            >
              {key}
            </button>
          ))}
      </div>

      {/* 信息面板 */}
      <div style={{
        padding: '16px',
        backgroundColor: 'white',
        borderRadius: '8px',
        fontSize: '12px',
        color: '#666',
        maxWidth: '500px',
        lineHeight: '1.6'
      }}>
        <strong>角色信息:</strong><br/>
        名称: {characterConfig.meta.name}<br/>
        作者: {characterConfig.meta.author}<br/>
        渲染类型: {characterConfig.meta.renderType}<br/>
        总帧数: {characterConfig.spriteSheet.totalFrames}<br/>
        尺寸: {characterConfig.spriteSheet.width}x{characterConfig.spriteSheet.height}<br/>
        行列: {characterConfig.spriteSheet.rows}x{characterConfig.spriteSheet.cols}
      </div>
    </div>
  );
}
