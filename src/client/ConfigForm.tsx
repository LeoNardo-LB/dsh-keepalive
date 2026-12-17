/**
 * Global config rows (spec D3/D6): Title + description on the left, a host
 * Input / Switch on the right, one divider per row. Presentation only; every
 * mutation goes through the store.
 */
import { useEffect, useState } from 'react'
import { U } from './primitives.ts'
import { Row } from './layout.tsx'
import type { KeepaliveStore } from './store.ts'
import type { KeepaliveConfig } from '../types.ts'

export function ConfigForm(props: { config: KeepaliveConfig; store: KeepaliveStore; pending: Record<string, true> }): React.ReactNode {
  const { config, store } = props
  const [interval, setIntervalValue] = useState(String(config.intervalMinutes))
  const [jitter, setJitter] = useState(String(config.jitterPercent))
  const [threshold, setThreshold] = useState(String(config.autoPause.threshold))
  // Unsaved user edits are sacred: while any field differs from the polled
  // config, the 5s status poll must not echo server values over them (#8).
  const dirty = interval !== String(config.intervalMinutes)
    || jitter !== String(config.jitterPercent)
    || threshold !== String(config.autoPause.threshold)
  useEffect(() => {
    if (dirty) return
    setIntervalValue(String(config.intervalMinutes))
    setJitter(String(config.jitterPercent))
    setThreshold(String(config.autoPause.threshold))
  }, [config, dirty])
  const parsed = { interval: Number(interval), jitter: Number(jitter), threshold: Number(threshold) }
  const valid = Number.isFinite(parsed.interval) && parsed.interval >= 1
    && Number.isFinite(parsed.jitter) && parsed.jitter >= 0 && parsed.jitter <= 100
    && Number.isFinite(parsed.threshold) && parsed.threshold >= 1
  const autoParkOn = config.autoPause.enabled === true
  return (
    <>
      <Row title="基准间隔（分钟）" desc="两次保活发送之间的平均间隔，最小 1 分钟；实际间隔由它和抖动共同决定。">
        <div className="ka-control">
          <span className="ka-number"><U.Input data-ka="cfg-interval" value={interval} inputMode="numeric" onChange={(e) => { setIntervalValue(e.target.value) }} /></span>
        </div>
      </Row>
      <Row title="抖动比例（%）" desc="实际间隔在基准上下随机浮动的百分比范围（0–100）。">
        <div className="ka-control">
          <span className="ka-number"><U.Input data-ka="cfg-jitter" value={jitter} inputMode="numeric" onChange={(e) => { setJitter(e.target.value) }} /></span>
        </div>
      </Row>
      <Row title="自动停放" desc="连续失败达到阈值后停放该提供商的调度，等待手动恢复。">
        <div className="ka-control">
          {U.Switch !== undefined
            ? (
              <span className="ka-toggle" data-ka="cfg-autopark">
                <U.Switch checked={autoParkOn} onChange={() => { void store.updateConfig({ autoPause: { enabled: !autoParkOn, threshold: config.autoPause.threshold } }) }} label="自动停放" />
              </span>
            )
            : (
              <U.Button
                data-ka="cfg-autopark"
                variant={autoParkOn ? 'primary' : 'outline'}
                size="sm"
                icon={autoParkOn ? <U.IconCheckOutline14 size={14} /> : undefined}
                onClick={() => { void store.updateConfig({ autoPause: { enabled: !autoParkOn, threshold: config.autoPause.threshold } }) }}
              >
                自动停放{autoParkOn ? '开' : '关'}
              </U.Button>
            )}
        </div>
      </Row>
      <Row title="停放阈值（次）" desc="连续失败达到该次数后自动停放，需手动恢复。">
        <div className="ka-control">
          <span className="ka-number"><U.Input data-ka="cfg-threshold" value={threshold} inputMode="numeric" onChange={(e) => { setThreshold(e.target.value) }} /></span>
        </div>
      </Row>
      <div className="ka-row">
        <div className="ka-row-text">
          <span className="ka-row-desc">修改后点击保存生效；任一字段非法时保存按钮会禁用。</span>
        </div>
        <div className="ka-control">
          <U.Button
            data-ka="cfg-save"
            variant="primary"
            size="sm"
            disabled={props.pending['config'] === true || !valid}
            onClick={() => {
              void store.updateConfig(
                {
                  intervalMinutes: Number(interval),
                  jitterPercent: Number(jitter),
                  autoPause: { enabled: config.autoPause.enabled, threshold: Number(threshold) }
                },
                { key: 'config', ok: '已保存配置' }
              )
            }}
          >
            {props.pending['config'] === true ? '保存中…' : '保存'}
          </U.Button>
        </div>
      </div>
    </>
  )
}
