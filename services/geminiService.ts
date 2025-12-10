import { GoogleGenAI } from "@google/genai";
import { Mockup, ProductType } from '../types';

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getProductPrompt = (type: ProductType): string => {
  switch (type) {
    case ProductType.TSHIRT:
      return "A professional studio photography shot of a high quality white cotton t-shirt with the provided logo design printed clearly on the center chest. The t-shirt is on a hanger or mannequin. Neutral background, soft studio lighting.";
    case ProductType.HOODIE:
      return "A high quality photo of a grey hoodie with the provided logo on the front. Laid flat on a wooden surface. Realistic fabric texture.";
    case ProductType.MUG:
      return "A close-up product shot of a white ceramic coffee mug on a kitchen table. The provided logo is printed on the side of the mug facing the camera. Morning sunlight.";
    case ProductType.CAP:
      return "A baseball cap resting on a shelf. The cap is navy blue. The provided logo is embroidered on the front panel.";
    case ProductType.TOTE:
      return "A canvas tote bag hanging on a hook. The provided logo is printed large on the side. Natural lighting, lifestyle aesthetic.";
    case ProductType.NOTEBOOK:
      return "A leather bound notebook on a desk next to a pen. The logo is embossed on the cover. Professional office setting.";
    case ProductType.PHONE_CASE:
      return "A modern smartphone case with the provided logo pattern on the back. Held in a hand. Blurred city background.";
    case ProductType.BOTTLE:
      return "A stainless steel water bottle with the provided logo laser etched on it. Standing on a gym floor.";
    default:
      return "A high quality product mock up containing the provided logo.";
  }
};

/**
 * Clean Base64 string to ensure it doesn't include the data URL prefix for the API if not needed,
 * BUT the new SDK examples often show passing inlineData directly.
 * The SDK expects the raw base64 string without the `data:image/png;base64,` prefix in the `data` field.
 */
const stripBase64Prefix = (base64: string): string => {
  return base64.replace(/^data:image\/[a-z]+;base64,/, "");
};

const getMimeType = (base64: string): string => {
  const match = base64.match(/^data:(image\/[a-z]+);base64,/);
  return match ? match[1] : 'image/png';
};

export const generateMockups = async (logoBase64: string, types: ProductType[]): Promise<Mockup[]> => {
  const promises = types.map(async (type) => {
    try {
      const prompt = getProductPrompt(type);
      const cleanBase64 = stripBase64Prefix(logoBase64);
      const mimeType = getMimeType(logoBase64);

      // Model: gemini-2.5-flash-image
      // We are "generating" a new image based on the logo + prompt.
      // This is effectively an editing/compositing task for the model if we frame it right,
      // or an image-to-image task where the input is the logo.
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: prompt
            },
            {
              inlineData: {
                mimeType: mimeType,
                data: cleanBase64
              }
            }
          ]
        }
      });

      // Extract image from response
      // Note: The response for image generation/editing usually comes in candidates[0].content.parts
      // and we need to look for inlineData.
      
      let generatedImageBase64 = '';
      
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData && part.inlineData.data) {
             generatedImageBase64 = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
             break;
          }
        }
      }

      if (!generatedImageBase64) {
        throw new Error(`No image generated for ${type}`);
      }

      return {
        id: Math.random().toString(36).substr(2, 9),
        productType: type,
        imageUrl: generatedImageBase64,
        originalPrompt: prompt,
        timestamp: Date.now()
      };

    } catch (error) {
      console.error(`Error generating mockup for ${type}:`, error);
      // We return a rejected promise or null to filter later, but for Promise.all we might want to catch individual failures
      throw error; 
    }
  });

  // Wait for all to finish. In a real app we might settle all and show partial results.
  const results = await Promise.all(promises);
  return results;
};

export const editMockup = async (currentImageBase64: string, editPrompt: string): Promise<string> => {
    const cleanBase64 = stripBase64Prefix(currentImageBase64);
    const mimeType = getMimeType(currentImageBase64);

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: editPrompt + ". Maintain the product and logo visibility but change the style/environment as requested."
            },
            {
              inlineData: {
                mimeType: mimeType,
                data: cleanBase64
              }
            }
          ]
        }
    });

    let generatedImageBase64 = '';
      
    if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData && part.inlineData.data) {
                generatedImageBase64 = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
                break;
            }
        }
    }

    if (!generatedImageBase64) {
        throw new Error("No image generated from edit");
    }

    return generatedImageBase64;
};