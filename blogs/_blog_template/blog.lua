--[[
  Blog filter, run on every post (blogs/<slug>/index.qmd or index.md).
  - Accepts the old front-matter names (summary, category, readTime) as well as
    Quarto's (description, categories).
  - Fills the blog-* variables that blogs/_blog_template/post.html uses.
  - Turns ::: {.callout-*} blocks into site-styled boxes (the site has no Bootstrap).
  - Writes blogs/<slug>/post.json, which blogs/_blog_template/build-index.ts gathers into data/blogs.json.
]]

local SITE = "https://lixiangxu.github.io"

local function str(v)
  if v == nil then return nil end
  local s = pandoc.utils.stringify(v)
  if s == "" then return nil end
  return s
end

local function list(v)
  local out = {}
  if v == nil then return out end
  if pandoc.utils.type(v) == "List" then
    for _, x in ipairs(v) do local s = str(x); if s then out[#out + 1] = s end end
  else
    local s = str(v)
    if s then
      for part in s:gmatch("[^,]+") do out[#out + 1] = (part:gsub("^%s+", ""):gsub("%s+$", "")) end
    end
  end
  return out
end

--- Minutes to read: 220 words/min for Latin text, 400 characters/min for Chinese/Japanese.
local function reading_minutes(blocks)
  local text = pandoc.utils.stringify(blocks)
  local cjk = 0
  local rest = text:gsub("[\xE3-\xE9][\x80-\xBF][\x80-\xBF]", function () cjk = cjk + 1; return " " end)
  local words = 0
  for _ in rest:gmatch("%S+") do words = words + 1 end
  return math.max(1, math.floor(words / 220 + cjk / 400 + 0.5))
end

local CALLOUT_TITLES = { note = "Note", tip = "Tip", warning = "Warning", important = "Important", caution = "Caution" }

function Div(el)
  for _, cls in ipairs(el.classes) do
    local kind = cls:match("^callout%-(%a+)$")
    if kind and CALLOUT_TITLES[kind] then
      local content = el.content
      local title = el.attributes["title"]
      local first = content[1]
      if not title and first and first.t == "Header" then
        title = pandoc.utils.stringify(first)
        content = pandoc.List({ table.unpack(content, 2) })
      end
      local box = pandoc.List({})
      if title ~= "" then
        box:insert(pandoc.Div({ pandoc.Plain({ pandoc.Str(title or CALLOUT_TITLES[kind]) }) }, { class = "note-title" }))
      end
      box:insert(pandoc.Div(content, { class = "note-content" }))
      return pandoc.Div(box, { class = "note-box note-" .. kind })
    end
  end
end

-- Quarto parses callouts into its own node before user filters run, so handle that node too.
function Callout(el)
  local kind = el.type or "note"
  if not CALLOUT_TITLES[kind] then kind = "note" end
  local title = el.title and pandoc.utils.stringify(el.title) or nil
  if title == "" then title = nil end
  local box = pandoc.List({})
  box:insert(pandoc.Div({ pandoc.Plain({ pandoc.Str(title or CALLOUT_TITLES[kind]) }) }, { class = "note-title" }))
  box:insert(pandoc.Div(el.content, { class = "note-content" }))
  return pandoc.Div(box, { class = "note-box note-" .. kind })
end

function Pandoc(doc)
  local m = doc.meta
  local input = quarto.doc.input_file
  local dir = pandoc.path.directory(input)
  local slug = pandoc.path.filename(dir)
  local base = SITE .. "/blogs/" .. slug .. "/"

  if m.description == nil and m.summary ~= nil then m.description = m.summary end
  if m.categories == nil and m.category ~= nil then m.categories = pandoc.List({ m.category }) end

  local cats = list(m.categories)
  local tags = {}
  for i = 2, #cats do tags[#tags + 1] = cats[i] end
  for _, t in ipairs(list(m.tags)) do tags[#tags + 1] = t end

  local date = str(m.date)
  if date then date = date:match("^(%d%d%d%d%-%d%d%-%d%d)") or date end

  local minutes = tonumber(str(m.readTime) or "") or reading_minutes(doc.blocks)
  local draft = m.draft == true or str(m.draft) == "true"

  local image = str(m.image)
  local image_url = SITE .. "/assets/profile.jpg"
  if image then image_url = image:match("^https?://") and image or base .. image end

  m["blog-slug"] = slug
  m["blog-url"] = base
  m["blog-category"] = cats[1] or ""
  m["blog-date"] = date or ""
  m["blog-readtime"] = tostring(minutes)
  m["blog-image"] = image_url
  m["blog-has-image"] = image ~= nil
  m["blog-draft"] = draft

  local rec = {
    slug = slug,
    title = str(m.title) or slug,
    date = date or "",
    category = cats[1] or "",
    summary = str(m.description) or "",
    readTime = minutes,
    tags = tags,
    image = image and image_url or nil,
    draft = draft,
  }
  if #tags == 0 then rec.tags = nil end
  local f = io.open(pandoc.path.join({ dir, "post.json" }), "w")
  if f then
    f:write(pandoc.json.encode(rec))
    f:close()
  end

  doc.meta = m
  return doc
end
