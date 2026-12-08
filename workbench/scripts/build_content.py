# -*- coding: utf-8 -*-
r"""
Compile static content bundles for Linear Algebra Workbench (Exam-First Lite v2).
Reads READ-ONLY from original textbook .md files + images/ + supplement_chapters/ +
data_source/reclassified_exercises.json + data_source/video_guides.json.
Generates:
  - public/images/*.webp (compressed WebP from PNG)
  - public/data/chapters/<sid>.json (Exam-First ultra-slim summary + tactics + pitfalls)
  - public/data/chapters_full/<sid>.json (lazy-loaded full layered textbook & textbook exercises)
  - public/data/curriculum.json & exercises_all.json
"""
import json
import os
import re
from collections import defaultdict
from PIL import Image

WORKBENCH_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEXTBOOK_ROOT = os.path.dirname(WORKBENCH_ROOT)
SUPP_MD = os.path.join(WORKBENCH_ROOT, 'supplement_chapters', '3.0.2_讲义补全_一般空间曲面_旋转曲面与空间曲线投影.md')
EX_JSON = os.path.join(WORKBENCH_ROOT, 'data_source', 'reclassified_exercises.json')
VIDEO_JSON = os.path.join(WORKBENCH_ROOT, 'data_source', 'video_guides.json')
PUB_DATA = os.path.join(WORKBENCH_ROOT, 'public', 'data')
PUB_CHAPS = os.path.join(PUB_DATA, 'chapters')
PUB_CHAPS_FULL = os.path.join(PUB_DATA, 'chapters_full')
PUB_IMAGES = os.path.join(WORKBENCH_ROOT, 'public', 'images')

OPTIONAL_SECTIONS = {'00', '2.6', '6.3'}
KEEP_BUPT_OPEN_SECTIONS = {'2.8', '3.0', '3.0.2', '6.0', '6.5'}
HIGH_FREQ_SECTIONS = {'5.1', '6.5', '2.5', '6.1', '5.2', '5.3', '6.2', '3.4', '3.3', '3.5'}

CHAPTER_MANIFEST = [
    ('00',    '序章 · 数学工具（选读）', '00 前置工具箱：数学预备知识',           '00_前置工具箱_数学预备知识.md'),
    ('1.1',   '第 1 章 向量引论',        '1.1 向量与线性组合',                     r'第1章\1.1_向量与线性组合.md'),
    ('1.2',   '第 1 章 向量引论',        '1.2 长度与点积',                         r'第1章\1.2_长度与点积.md'),
    ('1.3',   '第 1 章 向量引论',        '1.3 矩阵与 Ax',                          r'第1章\1.3_矩阵.md'),
    ('2.1',   '第 2 章 矩阵与消元',      '2.1 向量与线性方程组',                   r'第2章\2.1_向量与线性方程组.md'),
    ('2.2',   '第 2 章 矩阵与消元',      '2.2 高斯消元法',                         r'第2章\2.2_高斯消元法.md'),
    ('2.3',   '第 2 章 矩阵与消元',      '2.3 利用矩阵进行消元',                   r'第2章\2.3_利用矩阵进行消元.md'),
    ('2.4',   '第 2 章 矩阵与消元',      '2.4 矩阵运算的规则',                     r'第2章\2.4_矩阵运算的规则.md'),
    ('2.5',   '第 2 章 矩阵与消元',      '2.5 逆矩阵',                             r'第2章\2.5_逆矩阵.md'),
    ('2.6',   '第 2 章 矩阵与消元',      '2.6 消元 = 分解：A=LU（选读）',          r'第2章\2.6_消元等于分解_A=LU.md'),
    ('2.7',   '第 2 章 矩阵与消元',      '2.7 转置与置换',                         r'第2章\2.7_转置与置换.md'),
    ('2.8',   '第 2 章 矩阵与消元',      '2.8 专题：相抵标准形与矩阵的秩',         r'第2章\2.8_讲义专题_相抵标准形与矩阵的秩.md'),
    ('3.0',   '第 3 章 空间与方程',      '3.0 专题：三维向量代数与空间解析几何',   r'第3章\3.0_讲义专题_三维向量代数与空间解析几何.md'),
    ('3.0.2', '第 3 章 空间与方程',      '3.0+ 讲义补全：空间曲面、旋转曲面与投影', SUPP_MD),
    ('3.1',   '第 3 章 空间与方程',      '3.1 向量空间',                           r'第3章\3.1_向量空间.md'),
    ('3.2',   '第 3 章 空间与方程',      '3.2 A 的零空间：求解 Ax=0 与 Rx=0',      r'第3章\3.2_A的零空间_求解Ax=0与Rx=0.md'),
    ('3.3',   '第 3 章 空间与方程',      '3.3 Ax=b 的全解',                        r'第3章\3.3_Ax=b的全解.md'),
    ('3.4',   '第 3 章 空间与方程',      '3.4 线性无关、基与维数',                 r'第3章\3.4_线性无关_基与维数.md'),
    ('3.5',   '第 3 章 空间与方程',      '3.5 四个子空间的维数',                   r'第3章\3.5_四个子空间的维数.md'),
    ('4.1',   '第 4 章 正交与投影',      '4.1 四个子空间的正交性',                 r'第4章\4.1_四个子空间的正交性.md'),
    ('4.2',   '第 4 章 正交与投影',      '4.2 投影',                               r'第4章\4.2_投影.md'),
    ('4.3',   '第 4 章 正交与投影',      '4.3 最小二乘估计',                       r'第4章\4.3_最小二乘估计.md'),
    ('4.4',   '第 4 章 正交与投影',      '4.4 标准正交基与格拉姆–施密特方法',      r'第4章\4.4_标准正交基与格拉姆-施密特方法.md'),
    ('5.1',   '第 5 章 行列式',          '5.1 行列式的性质',                       r'第5章\5.1_行列式的性质.md'),
    ('5.2',   '第 5 章 行列式',          '5.2 排列与代数余子式',                   r'第5章\5.2_排列与代数余子式.md'),
    ('5.3',   '第 5 章 行列式',          '5.3 克拉默法则、逆矩阵与体积',           r'第5章\5.3_克拉默法则_逆矩阵与体积.md'),
    ('6.0',   '第 6 章 特征值与二次型',  '6.0 专题：一般线性空间与线性变换',       r'第6章\6.0_讲义专题_一般线性空间与线性变换.md'),
    ('6.1',   '第 6 章 特征值与二次型',  '6.1 特征值简介',                         r'第6章\6.1_特征值简介.md'),
    ('6.2',   '第 6 章 特征值与二次型',  '6.2 矩阵对角化',                         r'第6章\6.2_矩阵对角化.md'),
    ('6.3',   '第 6 章 特征值与二次型',  '6.3 微分方程组（选读）',                 r'第6章\6.3_微分方程组.md'),
    ('6.4',   '第 6 章 特征值与二次型',  '6.4 对称矩阵',                           r'第6章\6.4_对称矩阵.md'),
    ('6.5',   '第 6 章 特征值与二次型',  '6.5 正定矩阵、二次型与二次曲面',         r'第6章\6.5_正定矩阵.md'),
]

FILE_TO_SEC = {}
for sid, _, _, rel in CHAPTER_MANIFEST:
    FILE_TO_SEC[os.path.basename(rel.replace('\\', '/'))] = sid


def rewrite_markdown_links(md_text: str) -> str:
    def repl_md_img(m):
        alt, img_name = m.group(1), m.group(2)
        if img_name.lower().endswith('.png'):
            img_name = img_name[:-4] + '.webp'
        return f'![{alt}](./images/{img_name})'

    def repl_html_img(m):
        quote, img_name = m.group(1), m.group(2)
        if img_name.lower().endswith('.png'):
            img_name = img_name[:-4] + '.webp'
        return f'src={quote}./images/{img_name}{quote}'

    md_text = re.sub(r'!\[([^\]]*)\]\((?:\.\./|\./)?images/([^)]+)\)', repl_md_img, md_text)
    md_text = re.sub(r'src=(["\'])(?:\.\./|\./)?images/([^"\']+)\1', repl_html_img, md_text)

    md_text = md_text.replace(
        r'\begin{array}{cccc|c} 1 & 0 & 3 & 1 & 2 \\ 1 & -3 & 0 & 1 & -1 \\ 2 & 1 & 7 & 2 & 5 \\ 4 & 2 & 14 & 0 & 6 \end{cases}\right)',
        r'\begin{array}{cccc|c} 1 & 0 & 3 & 1 & 2 \\ 1 & -3 & 0 & 1 & -1 \\ 2 & 1 & 7 & 2 & 5 \\ 4 & 2 & 14 & 0 & 6 \end{array}\right)',
    )
    md_text = re.sub(r'(\\begin\{array\}\{[^}]*)\\\|([^}]*\})', r'\1|\2', md_text)

    def repl_link(m):
        label, target = m.group(1), m.group(2)
        base = os.path.basename(target.split('#')[0])
        if base in FILE_TO_SEC:
            return f'[{label}](#/chapter/{FILE_TO_SEC[base]})'
        if base == 'README.md':
            return f'[{label}](#/overview)'
        return m.group(0)

    md_text = re.sub(r'(?<!!)\[([^\]]+)\]\(([^)]+\.md(?:#[^)]*)?)\)', repl_link, md_text)
    return md_text


def clean_summary_text(raw: str) -> str:
    txt = re.sub(r'<[^>]+>', '', raw)
    txt = re.sub(r'\*\*([^*]+)\*\*', r'\1', txt)
    txt = re.sub(r'\s+', ' ', txt).strip()
    return txt


def fold_long_detail_blockquotes(md_chunk: str) -> str:
    lines = md_chunk.splitlines()
    out = []
    i = 0
    in_code = False

    while i < len(lines):
        s = lines[i].strip()
        if s.startswith('```'):
            in_code = not in_code
            out.append(lines[i])
            i += 1
            continue

        if not in_code and s.startswith('>'):
            j = i
            bq_lines = []
            while j < len(lines) and lines[j].strip().startswith('>'):
                bq_lines.append(lines[j])
                j += 1
            block_text = '\n'.join(bq_lines)
            lower_blk = block_text.lower()

            has_blue = '#1565c0' in lower_blk
            has_purple = '#6a1b9a' in lower_blk
            has_keep_marker = (
                '#0d7a5f' in lower_blk
                or '#c62828' in lower_blk
                or '⚠️' in block_text
                or '🎯' in block_text
                or '📌' in block_text
                or '🔍' in block_text
                or '📖 本节学习导语' in block_text
                or '📖 本节定位' in block_text
                or '🗺️ 课程定位' in block_text
                or '本节高频考点' in block_text
            )

            if (has_blue or has_purple) and not has_keep_marker and len(block_text) > 260:
                unquoted = [re.sub(r'^>\s?', '', ln) for ln in bq_lines]
                inner_md = '\n'.join(unquoted).strip()

                first_bold = re.search(r'\*\*([^*]{2,48})\*\*', inner_md)
                if first_bold:
                    title_hint = clean_summary_text(first_bold.group(1)).rstrip('：:')
                elif has_purple:
                    title_hint = '🔗 对接北邮讲义与记号补充'
                else:
                    title_hint = '💡 随堂细节拆解与算例展开'

                if has_purple and not has_blue and '🔗' not in title_hint:
                    summary_label = f'🔗 展开记号对接：{title_hint}'
                elif '💡' not in title_hint and '🔗' not in title_hint:
                    summary_label = f'💡 展开细节拆解：{title_hint}'
                else:
                    summary_label = f'展开：{title_hint}'

                cjk_cnt = len(re.findall(r'[\u4e00-\u9fff]', inner_md))
                out.append('<details class="la-fold la-fold-note" data-fold-kind="note">')
                out.append(f'<summary>{summary_label}（约 {max(1, cjk_cnt)} 字）</summary>')
                out.append('')
                out.append(inner_md)
                out.append('')
                out.append('</details>')
                i = j
                continue

            out.extend(bq_lines)
            i = j
            continue

        out.append(lines[i])
        i += 1

    return '\n'.join(out)


def fold_exercise_h2_section(section_md: str) -> str:
    lines = section_md.splitlines()
    h2_line = lines[0]
    h2_title = h2_line.lstrip('#').strip()
    rest = '\n'.join(lines[1:])

    sub_parts = re.split(r'(?m)(?=^###\s+)', rest)
    intro = sub_parts[0].strip()
    items = [p.strip() for p in sub_parts[1:] if p.strip()]

    folded_items = []
    for item in items:
        item_lines = item.splitlines()
        h3_raw = item_lines[0].lstrip('#').strip()
        h3_clean = clean_summary_text(h3_raw)
        folded_items.append(
            f'<details class="la-fold la-fold-item" data-fold-kind="item">\n'
            f'<summary>📝 {h3_clean}</summary>\n\n'
            f'{item}\n\n'
            f'</details>'
        )

    inner_parts = [h2_line]
    if intro:
        inner_parts.append(intro)
    if folded_items:
        inner_parts.extend(folded_items)
    elif rest.strip():
        inner_parts.append(rest.strip())

    count_label = f'（共 {len(items)} 题，点击按题展开核对）' if items else '（按需展开）'
    return (
        f'<details class="la-fold la-fold-exercises" data-fold-kind="exercises">\n'
        f'<summary>🎯 展开教材配套课后习题与详证{count_label} · {clean_summary_text(h2_title)}</summary>\n\n'
        + '\n\n'.join(inner_parts)
        + '\n\n</details>'
    )


def fold_bupt_h2_section(section_md: str) -> str:
    lines = section_md.splitlines()
    h2_title = clean_summary_text(lines[0].lstrip('#').strip())
    return (
        f'<details class="la-fold la-fold-bupt" data-fold-kind="bupt">\n'
        f'<summary>📘 展开北邮讲义严谨定理与同步补全 · {h2_title}</summary>\n\n'
        f'{section_md.strip()}\n\n'
        f'</details>'
    )


def condense_lecture_markdown(sid: str, md_text: str) -> str:
    lines = md_text.splitlines()
    sections = []
    cur_lines = []
    in_code = False

    for line in lines:
        s = line.strip()
        if s.startswith('```'):
            in_code = not in_code
        if not in_code and re.match(r'^##\s+', line):
            sections.append('\n'.join(cur_lines))
            cur_lines = [line]
        else:
            cur_lines.append(line)
    sections.append('\n'.join(cur_lines))

    processed = []
    for idx, sec in enumerate(sections):
        if idx == 0:
            processed.append(fold_long_detail_blockquotes(sec))
            continue

        h2_line = sec.splitlines()[0] if sec.splitlines() else ''
        if any(k in h2_line for k in ('配套讲义习题', '期末高频考点实战演练')):
            processed.append(fold_exercise_h2_section(sec))
        elif (
            sid not in KEEP_BUPT_OPEN_SECTIONS
            and any(k in h2_line for k in ('北邮讲义同步补全', '北邮讲义同步对接', '对接北邮讲义：'))
        ):
            processed.append(fold_bupt_h2_section(sec))
        else:
            processed.append(fold_long_detail_blockquotes(sec))

    return '\n\n'.join(p for p in processed if p.strip())


def split_h2_sections(md_text: str) -> list[str]:
    lines = md_text.splitlines()
    sections = []
    cur = []
    in_code = False
    for ln in lines:
        if ln.strip().startswith('```'):
            in_code = not in_code
        if not in_code and re.match(r'^##\s+', ln):
            sections.append('\n'.join(cur))
            cur = [ln]
        else:
            cur.append(ln)
    sections.append('\n'.join(cur))
    return sections


def strip_trailing_nav(section_md: str) -> str:
    # Remove bottom prev/next textbook markdown links line
    cleaned = re.sub(
        r'\n+---\s*\n+(?:⬅️|上一节|🏠|\[)[^\n]*(?:下一节|教材总目录|README)[^\n]*\s*$',
        '',
        section_md.strip(),
    )
    return cleaned.strip()


def extract_callout_lines(theory_md: str, color_hex: str, required_markers: tuple[str, ...], limit: int = 5) -> list[str]:
    results = []
    seen = set()
    for ln in theory_md.splitlines():
        s = ln.strip()
        if not s.startswith('>'):
            continue
        low = s.lower()
        if color_hex not in low:
            continue
        if '勘误' in s:
            continue
        if not any(m in s for m in required_markers):
            continue
        # Ensure balanced $$ on single line
        if s.count('$$') % 2 != 0:
            continue
        if len(s) > 620:
            continue
        norm_key = clean_summary_text(s)[:60]
        if norm_key in seen:
            continue
        seen.add(norm_key)
        # Keep as clean bullet/quote block line
        results.append(s)
        if len(results) >= limit:
            break
    return results


def build_exam_brief_markdown(
    sid: str,
    title: str,
    md_rewritten: str,
    ex_count: int,
    synth_count: int,
    is_high_freq: bool,
) -> str:
    """
    Build an Exam-First ultra-concise brief for high-score exam preparation:
      - Keeps 3.0.2 intact (already 7.4k formula-dense supplement)
      - Puts summary table + core formulas FIRST
      - Adds opening high-freq exam preview,要点回顾 (if concise), 考场起手式, and 必避易错坑
    """
    if sid == '3.0.2':
        return strip_trailing_nav(md_rewritten)

    sections = split_h2_sections(md_rewritten)
    preamble = sections[0]

    # H1 title
    h1_match = re.search(r'(?m)^#\s+(.+)$', preamble)
    h1_line = f'# {h1_match.group(1).strip()}' if h1_match else f'# {title}'

    # Opening exam preview callout
    pre_tips = []
    for ln in preamble.splitlines():
        s = ln.strip()
        if s.startswith('>') and any(k in s for k in ('🎯', '高频考点')):
            if len(s) <= 750 and s.count('$$') % 2 == 0:
                pre_tips.append(s)
        if len(pre_tips) >= 2:
            break

    # Extract summary H2 and 要点回顾 H2
    summary_sec = ''
    key_review_sec = ''
    theory_secs = []
    for sec in sections[1:]:
        h2 = sec.splitlines()[0] if sec.splitlines() else ''
        if any(k in h2 for k in ('一张表', '速查表', '核心速查')):
            summary_sec = strip_trailing_nav(sec)
        elif '要点回顾' in h2:
            if len(sec) <= 4500:
                key_review_sec = strip_trailing_nav(sec)
        elif any(k in h2 for k in ('配套讲义习题', '实战演练', '章节导航')):
            continue
        else:
            theory_secs.append(sec)

    theory_txt = '\n\n'.join(theory_secs)
    tactics = extract_callout_lines(theory_txt, '#0d7a5f', ('🎯', '🧠', '起手式', '口诀', '📌'), limit=5)
    pitfalls = extract_callout_lines(theory_txt, '#c62828', ('⚠️', '🔀'), limit=5)

    blocks = [h1_line]

    if ex_count > 0:
        freq_badge = '🔥 高频必刷章节' if is_high_freq else '📌 真题考点章节'
        synth_note = f'（含 {synth_count} 道跨章综合）' if synth_count > 0 else ''
        blocks.append(
            f'> <span style="color: #0D7A5F;">**{freq_badge}** · 本讲关联 **{ex_count} 道**历年真题{synth_note}。'
            f'下方已浓缩为「速查一张表 + 考场起手式 + 易错雷区」，建议直接看表后刷右侧真题；卡壳时再切顶部「📖 完整教材」。</span>'
        )
    else:
        blocks.append(
            '> <span style="color: #1565C0;">**📦 零真题概念底座**：本讲无直接归属期末真题，主要用于打通前置概念与记号；考前速扫下方一张表即可，勿耗时长读。</span>'
        )

    if pre_tips:
        blocks.append('\n>\n'.join(pre_tips))

    if summary_sec:
        blocks.append(summary_sec)

    if key_review_sec:
        blocks.append(key_review_sec)

    if tactics:
        blocks.append('## 🎯 考场高频起手式与口诀\n\n' + '\n>\n'.join(tactics))

    if pitfalls:
        blocks.append('## ⚠️ 必避易错与易混雷区\n\n' + '\n>\n'.join(pitfalls))

    return '\n\n---\n\n'.join(blocks)


def estimate_read_minutes(md_text: str, minimum: int = 2) -> tuple[int, int]:
    no_tags = re.sub(r'<[^>]+>', '', md_text)
    cjk = len(re.findall(r'[\u4e00-\u9fff]', no_tags))
    math_blocks = len(re.findall(r'\$\$[\s\S]+?\$\$|\$[^$\n]+?\$', no_tags))
    effective_units = cjk + math_blocks * 4
    mins = max(minimum, round(effective_units / 360))
    return len(re.sub(r'\s+', '', no_tags)), mins


def extract_toc(md_text: str) -> list[dict]:
    toc = []
    in_code = False
    for line in md_text.splitlines():
        s = line.strip()
        if s.startswith('```'):
            in_code = not in_code
            continue
        if in_code:
            continue
        m = re.match(r'^(#{2,3})\s+(.+)$', s)
        if m:
            lvl = len(m.group(1))
            raw = m.group(2).strip()
            plain = re.sub(r'`([^`]+)`', r'\1', raw)
            plain = re.sub(r'\*\*([^*]+)\*\*', r'\1', plain)
            toc.append({'level': lvl, 'raw': raw, 'text': plain})
    return toc


def extract_search_keywords(toc: list[dict], md_text: str) -> str:
    seen = set()
    terms = []
    for t in toc:
        cleaned = re.sub(r'\$[^$]+\$', '', t['text']).strip()
        if cleaned and cleaned not in seen:
            seen.add(cleaned)
            terms.append(cleaned)
    for m in re.finditer(r'\*\*([^*\n]{2,24})\*\*', md_text):
        term = re.sub(r'\$[^$]+\$|<[^>]+>', '', m.group(1)).strip(' ：:。，,()（）')
        if len(term) >= 2 and term not in seen and not term.startswith('例') and not term.startswith('习题'):
            seen.add(term)
            terms.append(term)
        if len(' '.join(terms)) > 1400:
            break
    return ' '.join(terms)


def verify_details_balance(sid: str, md_text: str) -> None:
    opens = len(re.findall(r'<details\b', md_text))
    closes = len(re.findall(r'</details>', md_text))
    if opens != closes:
        raise RuntimeError(f'Unbalanced <details> in {sid}: open={opens}, close={closes}')


def convert_images_to_webp() -> set[str]:
    os.makedirs(PUB_IMAGES, exist_ok=True)
    for old_name in os.listdir(PUB_IMAGES):
        if old_name.lower().endswith(('.png', '.webp')):
            os.remove(os.path.join(PUB_IMAGES, old_name))

    src_img_dir = os.path.join(TEXTBOOK_ROOT, 'images')
    converted = set()
    src_bytes = 0
    dst_bytes = 0
    for fname in sorted(os.listdir(src_img_dir)):
        src = os.path.join(src_img_dir, fname)
        if not os.path.isfile(src):
            continue
        src_bytes += os.path.getsize(src)
        stem, _ = os.path.splitext(fname)
        out_name = f'{stem}.webp'
        dst = os.path.join(PUB_IMAGES, out_name)
        with Image.open(src) as im:
            if im.mode not in ('RGB', 'RGBA'):
                im = im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
            im.save(dst, format='WEBP', quality=82, method=6)
        dst_bytes += os.path.getsize(dst)
        converted.add(out_name)

    print(
        f'Converted {len(converted)} images to WebP: '
        f'{src_bytes/1024/1024:.2f} MB -> {dst_bytes/1024/1024:.2f} MB '
        f'({(1 - dst_bytes/src_bytes)*100:.1f}% reduction)'
    )
    return converted


def main():
    os.makedirs(PUB_DATA, exist_ok=True)
    os.makedirs(PUB_CHAPS, exist_ok=True)
    os.makedirs(PUB_CHAPS_FULL, exist_ok=True)

    copied_imgs = convert_images_to_webp()

    exercises = json.load(open(EX_JSON, encoding='utf-8'))
    video_guides_map = json.load(open(VIDEO_JSON, encoding='utf-8'))

    by_target = defaultdict(list)
    unlocks_by_prereq = defaultdict(list)
    for ex in exercises:
        tgt = ex['target_section']
        by_target[tgt].append(ex)
        for pr in ex['prereq_sections']:
            if pr != tgt:
                unlocks_by_prereq[pr].append({
                    'id': ex['id'],
                    'target_section': tgt,
                    'main_l_name': ex['main_l_name'],
                    'pdf_chapter': ex['pdf_chapter'],
                    'prereq_sections': ex['prereq_sections'],
                })

    missing_imgs = []
    curriculum = []
    total_full_chars = 0
    total_exam_chars = 0

    for idx, (sid, grp, title, rel_path) in enumerate(CHAPTER_MANIFEST):
        norm_rel = rel_path.replace('\\', '/')
        full_p = norm_rel if os.path.isabs(norm_rel) else os.path.join(TEXTBOOK_ROOT, norm_rel)
        raw_md = open(full_p, encoding='utf-8').read()
        md_rewritten = rewrite_markdown_links(raw_md)
        md_full = condense_lecture_markdown(sid, md_rewritten)
        verify_details_balance(sid, md_full)

        sec_exs = by_target.get(sid, [])
        sec_exs_sorted = sorted(
            sec_exs,
            key=lambda x: (1 if x['is_synthesis'] else 0, tuple(int(k) for k in x['id'].split('.'))),
        )
        direct_cnt = sum(1 for e in sec_exs_sorted if not e['is_synthesis'])
        synth_cnt = sum(1 for e in sec_exs_sorted if e['is_synthesis'])
        future_unlocks = unlocks_by_prereq.get(sid, [])
        is_high_freq = sid in HIGH_FREQ_SECTIONS
        has_exercises = len(sec_exs_sorted) > 0

        md_exam = build_exam_brief_markdown(
            sid, title, md_rewritten, len(sec_exs_sorted), synth_cnt, is_high_freq
        )

        for md_check in (md_full, md_exam):
            for img_m in re.finditer(r'!\[[^\]]*\]\(\./images/([^)]+)\)', md_check):
                if img_m.group(1) not in copied_imgs:
                    missing_imgs.append((sid, img_m.group(1)))

        toc_exam = extract_toc(md_exam)
        toc_full = extract_toc(md_full)

        full_chars, full_mins = estimate_read_minutes(md_rewritten, minimum=6)
        exam_chars, exam_mins = estimate_read_minutes(md_exam, minimum=2)
        total_full_chars += full_chars
        total_exam_chars += exam_chars

        v_guides = video_guides_map.get(sid, [])
        is_optional = sid in OPTIONAL_SECTIONS
        prev_id = CHAPTER_MANIFEST[idx - 1][0] if idx > 0 else None
        next_id = CHAPTER_MANIFEST[idx + 1][0] if idx + 1 < len(CHAPTER_MANIFEST) else None

        # Primary slim Exam-First chapter bundle
        chap_bundle = {
            'id': sid,
            'group': grp,
            'title': title,
            'prevId': prev_id,
            'nextId': next_id,
            'readMinutes': exam_mins,
            'coreReadMinutes': exam_mins,
            'examReadMinutes': exam_mins,
            'fullReadMinutes': full_mins,
            'coreChars': exam_chars,
            'examChars': exam_chars,
            'fullChars': full_chars,
            'isOptional': is_optional,
            'isHighFreq': is_high_freq,
            'hasExercises': has_exercises,
            'hasFullBundle': True,
            'videoGuides': v_guides,
            'toc': toc_exam,
            'markdown': md_exam,
            'exercises': sec_exs_sorted,
            'futureUnlocks': future_unlocks,
            'isSupplement': (sid == '3.0.2'),
        }
        with open(os.path.join(PUB_CHAPS, f'{sid}.json'), 'w', encoding='utf-8') as f:
            json.dump(chap_bundle, f, ensure_ascii=False)

        # Lazy-loaded full layered textbook payload
        full_payload = {
            'id': sid,
            'toc': toc_full,
            'markdown': md_full,
        }
        with open(os.path.join(PUB_CHAPS_FULL, f'{sid}.json'), 'w', encoding='utf-8') as f:
            json.dump(full_payload, f, ensure_ascii=False)

        curriculum.append({
            'id': sid,
            'index': idx,
            'group': grp,
            'title': title,
            'readMinutes': exam_mins,
            'coreReadMinutes': exam_mins,
            'examReadMinutes': exam_mins,
            'fullReadMinutes': full_mins,
            'coreChars': exam_chars,
            'examChars': exam_chars,
            'fullChars': full_chars,
            'isOptional': is_optional,
            'isHighFreq': is_high_freq,
            'hasExercises': has_exercises,
            'videoCount': len(v_guides),
            'videos': [
                {
                    'id': vg['id'],
                    'platform': vg['platform'],
                    'episode': vg['episode'],
                    'title': vg['title'],
                    'duration': vg['duration'],
                    'bilibiliUrl': vg.get('bilibiliUrl', ''),
                    'youtubeUrl': vg['youtubeUrl'],
                }
                for vg in v_guides
            ],
            'directCount': direct_cnt,
            'synthesisCount': synth_cnt,
            'totalCount': len(sec_exs_sorted),
            'futureUnlockCount': len(future_unlocks),
            'isSupplement': (sid == '3.0.2'),
            'topicNames': sorted({e['main_l_name'] for e in sec_exs_sorted if e['main_l_name']}),
            'searchKeywords': extract_search_keywords(toc_full, md_rewritten),
        })

    if missing_imgs:
        raise RuntimeError(f'Missing referenced images: {missing_imgs}')

    with open(os.path.join(PUB_DATA, 'curriculum.json'), 'w', encoding='utf-8') as f:
        json.dump(curriculum, f, ensure_ascii=False, indent=2)

    with open(os.path.join(PUB_DATA, 'exercises_all.json'), 'w', encoding='utf-8') as f:
        json.dump(exercises, f, ensure_ascii=False)

    ex_chaps = [c for c in curriculum if c['hasExercises']]
    ex_mins = sum(c['examReadMinutes'] for c in ex_chaps)
    print(
        f'Built {len(curriculum)} chapters (exam-first + full lazy) + {len(exercises)} exercises!\n'
        f'Exam-brief chars (32 chaps): {total_exam_chars:,} vs Full chars: {total_full_chars:,} '
        f'({(1 - total_exam_chars/total_full_chars)*100:.1f}% reduction)\n'
        f'Mainline 20 exercise-bearing chapters total examReadMinutes: {ex_mins}m ({ex_mins/60:.2f}h)'
    )


if __name__ == '__main__':
    main()
