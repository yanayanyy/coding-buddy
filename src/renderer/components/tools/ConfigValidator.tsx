/**
 * 配置验证 UI 组件
 *
 * 提供用户界面来验证角色包配置，并显示详细的错误报告。
 */

import React, { useState } from 'react';
import { SpriteValidator } from '../../core/validation/SpriteValidator';
import { ValidationReportFormatter } from '../../core/validation/ValidationReport';
import type { CharacterConfig } from '../../../shared/types/character.types';

interface ConfigValidatorProps {
  config: CharacterConfig;
  onFix?: (field: string, value: any) => void;
}

export const ConfigValidator: React.FC<ConfigValidatorProps> = ({ config, onFix }) => {
  const [validationResult, setValidationResult] = useState<ReturnType<SpriteValidator['validate']> | null>(null);
  const [spriteSheetImage, setSpriteSheetImage] = useState<HTMLImageElement | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const handleValidate = async () => {
    setIsValidating(true);
    const validator = new SpriteValidator();
    const result = validator.validate(config, spriteSheetImage || undefined);
    setValidationResult(result);
    setIsValidating(false);
  };

  const handleLoadImage = async (file: File) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.src = url;
    await new Promise((resolve) => {
      img.onload = resolve;
    });
    setSpriteSheetImage(img);
  };

  const getReportColor = () => {
    if (!validationResult) return 'gray';
    return validationResult.valid ? 'green' : 'red';
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h2>角色配置验证器</h2>

      <div style={{ marginBottom: '20px' }}>
        <h3>1. 上传精灵图（可选）</h3>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleLoadImage(file);
          }}
        />
        {spriteSheetImage && (
          <span style={{ marginLeft: '10px', color: 'green' }}>
            ✓ 已加载 ({spriteSheetImage.width}x{spriteSheetImage.height})
          </span>
        )}
      </div>

      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={handleValidate}
          disabled={isValidating}
          style={{
            padding: '10px 20px',
            fontSize: '16px',
            cursor: isValidating ? 'not-allowed' : 'pointer',
            opacity: isValidating ? 0.6 : 1,
          }}
        >
          {isValidating ? '验证中...' : '开始验证'}
        </button>
      </div>

      {validationResult && (
        <div
          style={{
            padding: '20px',
            backgroundColor: '#f5f5f5',
            border: `2px solid ${getReportColor()}`,
            borderRadius: '8px',
          }}
        >
          <h3 style={{ color: getReportColor() }}>
            {validationResult.valid ? '✅ 验证通过' : '❌ 验证失败'}
          </h3>

          <div style={{ marginTop: '20px' }}>
            <h4>配置摘要</h4>
            <ul>
              <li>Schema 版本: {validationResult.summary.schemaVersion || '1.0 (默认)'}</li>
              <li>
                高级功能: {validationResult.summary.hasAdvancedFeatures ? '已启用' : '未启用'}
              </li>
              {validationResult.summary.enabledFeatures.length > 0 && (
                <li>
                  启用的功能:
                  <ul>
                    {validationResult.summary.enabledFeatures.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </li>
              )}
            </ul>
          </div>

          {validationResult.errors.length > 0 && (
            <div style={{ marginTop: '20px' }}>
              <h4>发现的问题</h4>
              {validationResult.errors.map((error, index) => (
                <div
                  key={index}
                  style={{
                    padding: '10px',
                    margin: '10px 0',
                    backgroundColor:
                      error.level === 'error'
                        ? '#fee'
                        : error.level === 'warning'
                        ? '#ffd'
                        : '#eef',
                    borderLeft: `4px solid ${
                      error.level === 'error'
                        ? 'red'
                        : error.level === 'warning'
                        ? 'orange'
                        : 'blue'
                    }`,
                  }}
                >
                  <div>
                    <strong>
                      [{error.code}] {error.level.toUpperCase()}
                    </strong>
                  </div>
                  <div>{error.message}</div>
                  {error.field && (
                    <div style={{ color: '#666' }}>
                      字段: <code>{error.field}</code>
                    </div>
                  )}
                  {error.suggestion && (
                    <div style={{ color: '#0066cc' }}>
                      💡 建议: {error.suggestion}
                    </div>
                  )}
                  {onFix && error.field && (
                    <button
                      onClick={() => onFix(error.field!, null)}
                      style={{
                        marginTop: '10px',
                        padding: '5px 10px',
                        fontSize: '12px',
                      }}
                    >
                      应用修复
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: '20px' }}>
            <h4>文本报告</h4>
            <pre
              style={{
                backgroundColor: '#fff',
                padding: '15px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                overflow: 'auto',
                maxHeight: '400px',
              }}
            >
              {ValidationReportFormatter.formatText(validationResult)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
