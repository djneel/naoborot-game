class PcmCapture extends AudioWorkletProcessor {
  constructor() {
    super()
    this.active = false
    this.channels = []
    this.length = 0
    this.port.onmessage = ({ data }) => {
      if (data === 'start') this.active = true
      if (data === 'stop') {
        this.active = false
        this.flush()
        this.port.postMessage({ finished: true })
      }
    }
  }

  flush() {
    if (!this.length) return
    const channels = this.channels.map(channel => channel.slice(0, this.length))
    this.port.postMessage({ channels }, channels.map(channel => channel.buffer))
    this.length = 0
  }

  process(inputs) {
    const channels = inputs[0]
    if (!this.active || !channels?.length || !channels[0].length) return true
    if (!this.channels.length) this.channels = channels.map(() => new Float32Array(4096))
    const frames = channels[0].length
    if (this.length + frames > 4096) this.flush()
    this.channels.forEach((buffer, index) => buffer.set(channels[index] ?? channels[0], this.length))
    this.length += frames
    if (this.length >= 4096) this.flush()
    return true
  }
}

registerProcessor('pcm-capture', PcmCapture)
