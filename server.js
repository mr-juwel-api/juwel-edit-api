const express = require("express");
const app = express();

const BASE = "https://apihub.agnes-ai.com/v1";

async function agnes(path, body) {
  const r = await fetch(BASE + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.AGNES_API_KEY}`
    },
    body: JSON.stringify(body)
  });
  const data = await r.json();
  if (!r.ok) throw Object.assign(new Error("Agnes error"), { status: r.status, data });
  return data;
}

// বাংলা / Banglish → English
async function toEnglish(text) {
  const data = await agnes("/chat/completions", {
    model: "agnes-2.5-flash",
    messages: [
      {
        role: "system",
        content: "Turn the user's photo edit request (Bangla, Banglish or English) into one clear English image editing instruction. Keep the original person and everything not mentioned unchanged. Reply with the instruction only."
      },
      { role: "user", content: text }
    ]
  });
  return data.choices[0].message.content.trim();
}

app.get("/api/edit", async (req, res) => {
  const { url, prompt, key } = req.query;
  const keys = (process.env.MY_KEY || "")
    .split(",").map(k => k.trim()).filter(Boolean);

  if (!keys.includes(key))
    return res.status(401).json({ error: "ভুল key" });
  if (!url || !prompt)
    return res.status(400).json({ error: "url আর prompt দিন" });

  try {
    const english = await toEnglish(prompt);
    console.log("Prompt:", prompt, "=>", english);

    const data = await agnes("/images/generations", {
      model: "agnes-image-2.1-flash",
      prompt: english,
      size: "1024x768",
      extra_body: { image: [url], response_format: "url" }
    });
    res.json({ author: "MR JUWEL", image: data.data[0].url });
  } catch (e) {
    res.status(e.status || 500).json({ error: e.data || e.message });
  }
});

app.listen(process.env.PORT || 3000);
