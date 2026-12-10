const video = document.getElementById('video')
let canvas
let displaySize

Promise.all([
  faceapi.nets.tinyFaceDetector.loadFromUri('./models'),
  faceapi.nets.faceLandmark68Net.loadFromUri('./models'),
  faceapi.nets.faceExpressionNet.loadFromUri('./models')
]).then(startVideo)
  .catch(err => console.error('Failed to load models:', err))

async function startVideo() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 720 }, height: { ideal: 560 } } })
    video.srcObject = stream
  } catch (err) {
    console.error('Error accessing camera:', err)
    return
  }

  // Wait for video to load metadata
  video.onloadedmetadata = () => {
    console.log('Video loaded, starting detection...')
    setupDetection()
  }
}

function setupDetection() {
  console.log('Video dimensions:', video.videoWidth, 'x', video.videoHeight)
  
  canvas = faceapi.createCanvasFromMedia(video)
  document.body.append(canvas)
  displaySize = { width: video.videoWidth, height: video.videoHeight }
  faceapi.matchDimensions(canvas, displaySize)
  
  console.log('Canvas dimensions set to:', displaySize)
  console.log('Canvas element:', canvas)
  
  setInterval(async () => {
    try {
      const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceExpressions()
      
      if (detections.length > 0) {
        console.log('Faces detected:', detections.length)
      }
      
      const resizedDetections = faceapi.resizeResults(detections, displaySize)
      
      canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
      faceapi.draw.drawDetections(canvas, resizedDetections)
      faceapi.draw.drawFaceLandmarks(canvas, resizedDetections)
      faceapi.draw.drawFaceExpressions(canvas, resizedDetections)
    } catch (err) {
      console.error('Detection error:', err)
    }
  }, 100)
}