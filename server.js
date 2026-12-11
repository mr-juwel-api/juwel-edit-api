const express = require("express");
const app = express();

app.get("/api/edit", async (req, res) => {
  const { url, prompt, key } = req.query;
  if (!process.env.MY_KEY || key !== process.env.MY_KEY)
    return res.status(401).json({ error: "ভুল key" });
  if (!url || !prompt)
    return res.status(400).json({ error: "url আর prompt দিন" });

  try {
    const r = await fetch("https://apihub.agnes-ai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.AGNES_API_KEY}`
      },
      body: JSON.stringify({
        model: "agnes-image-2.1-flash",
        prompt,
        size: "1024x768",
        extra_body: { image: [url], response_format: "url" }
      })
    });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: data });
    res.json({ author: "MR JUWEL", image: data.data[0].url });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(process.env.PORT || 3000);
