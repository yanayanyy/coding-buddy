/**
 * 验证报告生成器
 *
 * 将验证结果转换为用户友好的错误报告。
 * 提供清晰的错误信息、建议和修复方案。
 */

import type { ValidationReport, ValidationError } from '../../../shared/types/spriteProcess.types';

export class ValidationReportFormatter {
  /**
   * 格式化验证报告为可读文本
   */
  static formatText(report: ValidationReport): string {
    const lines: string[] = [];

    // 标题
    lines.push('='.repeat(60));
    lines.push('精灵图验证报告');
    lines.push('='.repeat(60));
    lines.push('');

    // 总体状态
    if (report.valid) {
      lines.push('✅ 验证通过！配置没有错误。');
    } else {
      lines.push('❌ 验证失败，发现错误需要修复。');
    }
    lines.push('');

    // 摘要信息
    lines.push('配置摘要:');
    lines.push(`  Schema 版本: ${report.summary.schemaVersion || '1.0 (默认)'}`);
    lines.push(`  高级功能: ${report.summary.hasAdvancedFeatures ? '已启用' : '未启用'}`);
    if (report.summary.enabledFeatures.length > 0) {
      lines.push(`  启用的功能:`);
      for (const feature of report.summary.enabledFeatures) {
        lines.push(`    - ${feature}`);
      }
    }
    lines.push('');

    // 错误和警告
    if (report.errors.length > 0) {
      const errors = report.errors.filter((e) => e.level === 'error');
      const warnings = report.errors.filter((e) => e.level === 'warning');
      const infos = report.errors.filter((e) => e.level === 'info');

      if (errors.length > 0) {
        lines.push('错误 (必须修复):');
        lines.push('-'.repeat(60));
        for (const error of errors) {
          lines.push(...this.formatValidationError(error, '❌'));
          lines.push('');
        }
      }

      if (warnings.length > 0) {
        lines.push('警告 (建议修复):');
        lines.push('-'.repeat(60));
        for (const warning of warnings) {
          lines.push(...this.formatValidationError(warning, '⚠️'));
          lines.push('');
        }
      }

      if (infos.length > 0) {
        lines.push('信息 (仅供参考):');
        lines.push('-'.repeat(60));
        for (const info of infos) {
          lines.push(...this.formatValidationError(info, 'ℹ️'));
          lines.push('');
        }
      }
    } else {
      lines.push('✓ 没有发现问题。');
      lines.push('');
    }

    // 底部
    lines.push('='.repeat(60));

    return lines.join('\n');
  }

  /**
   * 格式化验证报告为 HTML
   */
  static formatHTML(report: ValidationReport): string {
    const lines: string[] = [];

    lines.push('<div class="validation-report">');
    lines.push('  <h2>精灵图验证报告</h2>');

    // 总体状态
    if (report.valid) {
      lines.push('  <div class="status success">✅ 验证通过！配置没有错误。</div>');
    } else {
      lines.push('  <div class="status error">❌ 验证失败，发现错误需要修复。</div>');
    }

    // 摘要信息
    lines.push('  <div class="summary">');
    lines.push('    <h3>配置摘要</h3>');
    lines.push('    <ul>');
    lines.push(`      <li>Schema 版本: ${report.summary.schemaVersion || '1.0 (默认)'}</li>`);
    lines.push(`      <li>高级功能: ${report.summary.hasAdvancedFeatures ? '已启用' : '未启用'}</li>`);
    if (report.summary.enabledFeatures.length > 0) {
      lines.push('      <li>启用的功能:');
      lines.push('        <ul>');
      for (const feature of report.summary.enabledFeatures) {
        lines.push(`          <li>${feature}</li>`);
      }
      lines.push('        </ul>');
      lines.push('      </li>');
    }
    lines.push('    </ul>');
    lines.push('  </div>');

    // 错误和警告
    if (report.errors.length > 0) {
      const errors = report.errors.filter((e) => e.level === 'error');
      const warnings = report.errors.filter((e) => e.level === 'warning');
      const infos = report.errors.filter((e) => e.level === 'info');

      if (errors.length > 0) {
        lines.push('  <div class="errors">');
        lines.push('    <h3>错误 (必须修复)</h3>');
        for (const error of errors) {
          lines.push(...this.formatValidationErrorHTML(error, 'error'));
        }
        lines.push('  </div>');
      }

      if (warnings.length > 0) {
        lines.push('  <div class="warnings">');
        lines.push('    <h3>警告 (建议修复)</h3>');
        for (const warning of warnings) {
          lines.push(...this.formatValidationErrorHTML(warning, 'warning'));
        }
        lines.push('  </div>');
      }

      if (infos.length > 0) {
        lines.push('  <div class="infos">');
        lines.push('    <h3>信息 (仅供参考)</h3>');
        for (const info of infos) {
          lines.push(...this.formatValidationErrorHTML(info, 'info'));
        }
        lines.push('  </div>');
      }
    } else {
      lines.push('  <div class="no-issues">✓ 没有发现问题。</div>');
    }

    lines.push('</div>');

    return lines.join('\n');
  }

  /**
   * 格式化单个验证错误（文本）
   */
  private static formatValidationError(error: ValidationError, icon: string): string[] {
    const lines: string[] = [];

    lines.push(`${icon} [${error.code}] ${error.message}`);

    if (error.field) {
      lines.push(`   字段: ${error.field}`);
    }

    if (error.suggestion) {
      lines.push(`   建议: ${error.suggestion}`);
    }

    return lines;
  }

  /**
   * 格式化单个验证错误（HTML）
   */
  private static formatValidationErrorHTML(error: ValidationError, level: string): string[] {
    const lines: string[] = [];

    lines.push('    <div class="validation-item">');
    lines.push(`      <div class="error-code">[${error.code}]</div>`);
    lines.push(`      <div class="error-message">${error.message}</div>`);

    if (error.field) {
      lines.push(`      <div class="error-field">字段: <code>${error.field}</code></div>`);
    }

    if (error.suggestion) {
      lines.push(`      <div class="error-suggestion">建议: ${error.suggestion}</div>`);
    }

    lines.push('    </div>');

    return lines;
  }

  /**
   * 获取快捷修复方案（如果可用）
   */
  static getQuickFixes(report: ValidationReport): QuickFix[] {
    const fixes: QuickFix[] = [];

    for (const error of report.errors) {
      if (error.level === 'error' && error.field && error.suggestion) {
        fixes.push({
          field: error.field,
          issue: error.message,
          suggestion: error.suggestion,
          code: error.code,
        });
      }
    }

    return fixes;
  }
}

/**
 * 快捷修复方案
 */
export interface QuickFix {
  /** 问题所在字段 */
  field: string;

  /** 问题描述 */
  issue: string;

  /** 修复建议 */
  suggestion: string;

  /** 错误代码 */
  code: string;
}
