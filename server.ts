import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Google GenAI securely, with custom telemetric User-Agent
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

/**
 * Endpoint 1: Analyze an app idea, suggest optimized structures and generate target-eliciting questions.
 */
app.post("/api/analyze-idea", async (req, res) => {
  try {
    const { idea, category } = req.body;

    if (!idea) {
      return res.status(400).json({ error: "Yêu cầu cung cấp ý tưởng ban đầu." });
    }

    const systemInstruction = `Bạn là một Kiến trúc sư Prompt (Prompt Architect) đẳng cấp thế giới chuyên tối ưu hóa các câu lệnh hệ thống (System Instructions) để xây dựng ứng dụng trên hệ thống Google AI Studio.
Nhiệm vụ của bạn là tiếp nhận ý tưởng sơ bộ về ứng dụng từ người dùng, phân tích và đề xuất:
1. Hai hoặc ba Cấu trúc Prompt Tối ưu (Suggested Prompt Structures) phù hợp nhất với loại ứng dụng đó (ví dụ: cấu trúc tập trung vào Quản lý State, cấu trúc tập trung vào Tương tác Visual, hoặc cấu trúc Hướng dữ liệu / Schema). Mỗi cấu trúc gồm nhiều chương/phần (sections) cụ thể và mục đích riêng biệt.
2. Từ 4 đến 5 Câu hỏi khai thác chuyên sâu (Clarifying Questions) để làm rõ các khía cạnh cực kỳ quan trọng giúp kiến tạo Prompt hệ thống hoàn hảo nhất. Các câu hỏi này phải đào sâu vào:
   - Các tính năng/luồng dữ liệu cốt lõi (Core features & workflows).
   - Thiết kế giao diện & Theme (Visual hierarchy & color mood).
   - Cách thức lưu trữ dữ liệu bền vững (Durable storage - Local Storage / Firestore / state).
   - Kiểm soát lỗi & ràng buộc kỹ thuật (Edge cases / Framework constraints).
   - Thư viện hoặc API bên ngoài cần sử dụng.
Mỗi câu hỏi nên đi kèm một mô tả ngắn về "bối cảnh" (context) tại sao cần hỏi câu hỏi đó, kèm theo một số tùy chọn trả lời gợi ý (gợi ý nhanh) để người dùng chọn nhanh nếu muốn.

Hãy trả về kết quả bằng TIẾNG VIỆT, theo định dạng JSON chặt chẽ khớp hoàn toàn với cấu trúc được yêu cầu.`;

    const userPrompt = `Dưới đây là thông tin ý tưởng sơ bộ từ người dùng:
Ý tưởng: "${idea}"
Phân loại ứng dụng: "${category || "Chưa phân loại"}"

Hãy tạo danh sách cấu trúc câu lệnh gợi ý tối ưu và các câu hỏi khai thác thông tin phản hồi ngược cho người dùng. Trả về dưới định dạng JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedStructures: {
              type: Type.ARRAY,
              description: "Danh sách các cấu trúc prompt hệ thống đề xuất tối ưu cho loại ứng dụng này.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "ID duy nhất (e.g., structure_1, structure_2)" },
                  name: { type: Type.STRING, description: "Tên phong cách cấu trúc (e.g., Cấu trúc Tập trung State & Logics, Giao diện Trải nghiệm Visual...)" },
                  description: { type: Type.STRING, description: "Mô tả ngắn gọn phong cách cấu trúc này giải quyết vấn đề gì." },
                  sections: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING, description: "Tiêu đề phần (e.g. 1. Vai trò & Persona, 2. Quy tắc phát triển React & State...)" },
                        description: { type: Type.STRING, description: "Mô tả chi tiết nội dung cần có trong phần này." },
                        purpose: { type: Type.STRING, description: "Mục tiêu tối ưu hóa phần này nhằm tránh lỗi gì từ AI Studio Builder." }
                      },
                      required: ["title", "description", "purpose"]
                    }
                  }
                },
                required: ["id", "name", "description", "sections"]
              }
            },
            questions: {
              type: Type.ARRAY,
              description: "Danh sách 4-5 câu hỏi làm rõ chiến lược phát triển ứng dụng.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "ID câu hỏi (e.g. q_1, q_2)" },
                  question: { type: Type.STRING, description: "Nội dung câu hỏi tường minh, dễ hiểu bằng tiếng Việt." },
                  context: { type: Type.STRING, description: "Giải thích tại sao thông tin này lại cực kỳ quan trọng đối với Prompt hệ thống." },
                  options: {
                    type: Type.ARRAY,
                    description: "3-4 phương án lựa chọn mẫu gợi ý cho khách hàng chọn nhanh.",
                    items: { type: Type.STRING }
                  }
                },
                required: ["id", "question", "context"]
              }
            }
          },
          required: ["suggestedStructures", "questions"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Không nhận được phản hồi từ AI.");
    }

    const parsedData = JSON.parse(resultText.trim());
    res.json(parsedData);
  } catch (err: any) {
    console.error("Lỗi trong quá trình phân tích ý tưởng:", err);
    res.status(500).json({ error: err.message || "Đã xảy ra lỗi hệ thống khi xử lý ý tưởng của bạn." });
  }
});

/**
 * Endpoint 2: Compile the final optimized Google AI Studio System Instructions, taking into account original idea, answers, and selected style structure.
 */
app.post("/api/generate-prompt", async (req, res) => {
  try {
    const { idea, category, questions, selectedStructureId, suggestedStructures } = req.body;

    if (!idea) {
      return res.status(400).json({ error: "Thiếu ý tưởng sơ bộ." });
    }
    if (!questions || !Array.isArray(questions)) {
      return res.status(400).json({ error: "Yêu cầu danh sách câu hỏi khai thác kèm câu trả lời." });
    }

    const structure = (suggestedStructures || []).find((s: any) => s.id === selectedStructureId) || suggestedStructures?.[0];

    // Build details from answers
    const answersText = questions.map((q: any) => `- Câu hỏi: ${q.question}\n- Trả lời: ${q.answer || "Không cung cấp (AI tự đưa ra phương án tối ưu)"}`).join("\n\n");

    const structureText = structure 
      ? `Cấu trúc prompt mong muốn: "${structure.name}"\nCác phần chính:\n${structure.sections.map((sec: any) => `- ${sec.title}: ${sec.description} (Mục tiêu: ${sec.purpose})`).join("\n")}`
      : "Cấu trúc tối ưu tự động dựa trên dạng ứng dụng.";

    const systemInstruction = `Bạn là một siêu Kỹ sư Prompt (Prompt Engineer) tốt nghiệp hạng ưu, chuyên tạo ra các Hệ thống Câu lệnh (System Instructions) chất lượng công nghiệp cho các mô hình ngôn ngữ lớn hoạt động tại Google AI Studio.
Nhiệm vụ của bạn là kết hợp hoàn hảo giữa Ý tưởng gốc, Các câu trả lời chi tiết của người dùng, và Phong cách Cấu trúc được chọn để viết một văn bản System Instructions (hoặc Prompt Hệ thống) hoàn chỉnh, cực kỳ chuyên nghiệp và tối ưu nhất bằng Tiếng Anh (vì AI ở AI Studio hiểu tiếng Anh tốt nhất để code dựng app).

HƯỚNG DẪN BIÊN SOẠN SYSTEM INSTRUCTIONS ĐẦU RA (Prompt cho AI Studio):
Prompt cần được thiết kế mang tính hệ thống chặt chẽ, tối ưu cho trình biên dịch code của AI Studio (bởi vì Agent của AI Studio sẽ dùng Prompt này để viết một app React hoàn chỉnh). Phải bao gồm các phần cốt lõi:
1. **Core Identity & Persona**: Định hình vai trò kỹ sư cao cấp chuyên về các công nghệ liên quan tới ứng dụng này.
2. **Context & High-Level Scope**: Ý tưởng gốc đã được làm rõ bằng các câu trả lời. Xác định rõ giới hạn biên giới của ứng dụng để tránh over-engineering.
3. **Strict Technical Stack & Architectural Rules**:
   - Sử dụng React 18+ với Vite và TypeScript.
   - Sử dụng Tailwind CSS cho việc tạo kiểu (import bằng '@import "tailwindcss";' ở src/index.css, không tạo các file css lẻ, không viết inline styles bừa bãi).
   - Nhập tất cả các icon từ 'lucide-react' (Sử dụng named imports, không tùy biến SVG).
   - Thêm chuyển động mượt mà bằng 'motion' nhập từ 'motion/react'.
   - Quản lý State: Tránh lỗi lặp render (infinite re-renders), lưu trữ bền vững (Local Storage cho app nhỏ, Firestore cho app lớn hợp tác và phân quyền). Khuyên sử dụng React state kết hợp Local Storage an toàn nếu được yêu cầu offline.
   - Thể hiện sự tinh tế trong mỹ thuật: Sự dụng typography tinh tế (e.g. Inter cho UI, JetBrains Mono cho số hiệu, Playfair Display cho tiêu đề nếu cần), mật độ bento-grid, khoảng trống âm (negative space), màu sắc có độ tương phản hợp chuẩn tiếp cận (accessibility standards).
4. **Step-by-Step Functional Specifications**: Từng tính năng cụ thể dưới góc độ của một kịch bản trải nghiệm người dùng, phân tách rõ các nhiệm vụ.
5. **Durable Persistence & Edge Case Safety Actions**: Các kịch bản xử lý dữ liệu trống (empty states), loading mượt mà, phân trang, lưu giữ tiến trình nếu người dùng reload trang.
6. **No Fake / Mock Data Policy**: Toàn bộ luồng kết nối APIs hoặc dữ liệu cá nhân phải thực hiện qua các APIs thực tế hoặc lưu trữ bền vững thực, không sử dụng JSON tĩnh giả để hiển thị nếu cần sự tương tác thực.

Lưu ý quan trọng: System Instructions đầu ra viết bằng TIẾNG ANH (đây là nội dung chính để copy-paste vào AI Studio).
Phần giải thích và phân tích cấu trúc prompt thì viết bằng TIẾNG VIỆT để giải thích cho người dùng hiểu các điểm tối ưu cải thiện.

Hãy trả về kết quả dưới dạng JSON khớp hoàn hảo với cấu trúc yêu cầu.`;

    const userPrompt = `Hãy biên soạn Prompt Hệ thống tối ưu chất lượng cao dựa trên các thông số sau:
- Ý tưởng gốc: "${idea}"
- Phân loại: "${category}"
- Các khía cạnh làm rõ qua câu hỏi:
${answersText}

- Phong cách cấu trúc đã lựa chọn:
${structureText}

Hãy tạo dữ liệu JSON chứa Prompt hoàn chỉnh bằng tiếng Anh (finalPrompt) và phần phân tích/giải thích tối ưu hóa bằng tiếng Việt (promptExplanation).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.3,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            finalPrompt: {
              type: Type.STRING,
              description: "Toàn bộ nội dung System Instruction viết bằng Tiếng Anh, phân chia từng phần rõ ràng bằng Markdown."
            },
            promptExplanation: {
              type: Type.STRING,
              description: "Lời giải thích bằng Tiếng Việt chỉ rõ các kỹ thuật tối ưu hóa đã cài cắm vào Prompt (ví dụ: cách chống render vô hạn, cấu hình Tailwind, xử lý icon) dưới dạng các gạch đầu dòng tiện theo dõi."
            }
          },
          required: ["finalPrompt", "promptExplanation"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Không nhận được phản hồi từ AI.");
    }

    const parsedData = JSON.parse(resultText.trim());
    res.json(parsedData);
  } catch (err: any) {
    console.error("Lỗi trong quá trình tạo Prompt cuối cùng:", err);
    res.status(500).json({ error: err.message || "Đã xảy ra lỗi hệ thống khi tổng hợp Prompt." });
  }
});

// Setup Vite Dev Server / Static Asset Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer();
