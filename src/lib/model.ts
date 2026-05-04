import * as tf from "@tensorflow/tfjs";

let model: tf.LayersModel | null = null;
let loadingPromise: Promise<tf.LayersModel> | null = null;

const MODEL_URL = process.env.NEXT_PUBLIC_MODEL_URL || "/model/model.json";

export async function loadModel(): Promise<tf.LayersModel> {
  if (model) return model;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    // Try webgl first, fallback to cpu
    try {
      await tf.setBackend("webgl");
      await tf.ready();
    } catch {
      await tf.setBackend("cpu");
      await tf.ready();
    }
    console.log("TF backend:", tf.getBackend());

    const m = await tf.loadLayersModel(MODEL_URL, {
      onProgress: (fraction) => {
        console.log(`Model loading: ${(fraction * 100).toFixed(0)}%`);
      },
    });

    model = m;
    return m;
  })();

  return loadingPromise;
}

export async function predict(
  imageElement: HTMLImageElement | HTMLCanvasElement
): Promise<{ classIndex: number; confidence: number; topK: { index: number; confidence: number }[] }> {
  const mdl = await loadModel();

  const tensor = tf.tidy(() => {
    return tf.browser
      .fromPixels(imageElement)
      .resizeNearestNeighbor([32, 32])
      .toFloat()
      .div(tf.scalar(255.0))
      .expandDims(0);
  });

  const predictions = mdl.predict(tensor) as tf.Tensor;
  const probabilities = Array.from(await predictions.data());
  tensor.dispose();
  predictions.dispose();

  const indexed = probabilities.map((p, i) => ({ index: i, confidence: p * 100 }));
  indexed.sort((a, b) => b.confidence - a.confidence);
  const topK = indexed.slice(0, 5);

  return {
    classIndex: topK[0].index,
    confidence: topK[0].confidence,
    topK,
  };
}
