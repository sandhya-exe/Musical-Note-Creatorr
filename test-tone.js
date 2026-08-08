// Test file to check Tone.js structure
import('tone').then(ToneModule => {
  console.log('ToneModule keys:', Object.keys(ToneModule).slice(0, 30))
  console.log('ToneModule.default:', ToneModule.default ? 'exists' : 'does not exist')
  console.log('ToneModule.Synth:', typeof ToneModule.Synth)
  if (ToneModule.default) {
    console.log('ToneModule.default.Synth:', typeof ToneModule.default.Synth)
  }
})

// Made with Bob
