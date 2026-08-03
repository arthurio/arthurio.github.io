"""
Functional tests for Arthur Rio's Astro 6 portfolio site.

Tests validate the built static site served by Astro preview against
the spec: page loads, content presence, external links, navigation anchors,
meta tags, dark mode toggle, CSS bundling, and avatar image.
"""

import json

import pytest
import requests
from bs4 import BeautifulSoup

BASE_URL = "http://localhost:4321"


@pytest.fixture(autouse=True)
def health_check():
    """Confirm the app is reachable before running tests."""
    resp = requests.get(f"{BASE_URL}/", timeout=10)
    assert resp.status_code == 200, f"Health check failed: {resp.status_code}"


@pytest.fixture(scope="module")
def page_html():
    """Fetch the index page once per module for HTML parsing tests."""
    resp = requests.get(f"{BASE_URL}/", timeout=10)
    return resp.text


@pytest.fixture(scope="module")
def soup(page_html):
    """Parse the index page HTML once per module."""
    return BeautifulSoup(page_html, "html.parser")


# --------------------------------------------------------------------------- #
# 1. Page loads
# --------------------------------------------------------------------------- #

class TestPageLoads:
    """GET / -- verify HTTP 200 and correct title."""

    def test_index_returns_200(self):
        resp = requests.get(f"{BASE_URL}/", timeout=10)
        assert resp.status_code == 200

    def test_page_title(self, soup):
        title_tag = soup.find("title")
        assert title_tag is not None, "No <title> tag found"
        assert title_tag.string == "Arthur Rio - Software Engineer"

    def test_content_type_html(self):
        resp = requests.get(f"{BASE_URL}/", timeout=10)
        ct = resp.headers.get("content-type", "")
        assert "text/html" in ct, f"Expected text/html, got {ct}"


# --------------------------------------------------------------------------- #
# 2. Content presence
# --------------------------------------------------------------------------- #

class TestContentPresence:
    """Verify key content is present on the page."""

    def test_arthur_rio_heading(self, soup):
        h1 = soup.find("h1")
        assert h1 is not None, "No <h1> found"
        assert "Arthur Rio" in h1.get_text()

    def test_pronouns(self, page_html):
        assert "he/him/his" in page_html

    def test_notivize_mention(self, page_html):
        assert "Notivize" in page_html

    def test_fastapi_filter_project(self, page_html):
        assert "fastapi-filter" in page_html

    def test_skills_section_exists(self, soup):
        skills_section = soup.find("section", id="skills")
        assert skills_section is not None, "No section with id='skills'"
        text = skills_section.get_text()
        assert "Python" in text
        assert "FastAPI" in text
        assert "SQLAlchemy" in text

    def test_contact_info(self, soup):
        contact_section = soup.find("section", id="contact")
        assert contact_section is not None
        text = contact_section.get_text()
        assert "arthur.rio44@gmail.com" in text

    def test_about_section(self, soup):
        about_section = soup.find("section", id="about")
        assert about_section is not None
        text = about_section.get_text()
        assert "Notivize" in text
        assert "FastAPI" in text

    def test_currently_learning(self, page_html):
        assert "asyncio" in page_html
        assert "SQLAlchemy" in page_html

    def test_footer_copyright(self, page_html):
        assert "Arthur Rio" in page_html
        assert "All rights reserved" in page_html


# --------------------------------------------------------------------------- #
# 3. External links
# --------------------------------------------------------------------------- #

class TestExternalLinks:
    """Verify that external links point to the correct URLs."""

    def test_linkedin_link(self, soup):
        link = soup.find("a", href="https://www.linkedin.com/in/arthurio/")
        assert link is not None, "LinkedIn link not found"

    def test_github_profile_link(self, soup):
        link = soup.find("a", href="https://github.com/arthurio")
        assert link is not None, "GitHub profile link not found"

    def test_email_link(self, soup):
        link = soup.find("a", href="mailto:arthur.rio44@gmail.com")
        assert link is not None, "Email mailto link not found"

    def test_fastapi_filter_link(self, soup):
        link = soup.find("a", href="https://github.com/arthurio/fastapi-filter")
        assert link is not None, "fastapi-filter project link not found"

    def test_stand_with_ukraine_link(self, soup):
        link = soup.find("a", href="https://vshymanskyy.github.io/StandWithUkraine/")
        assert link is not None, "Stand With Ukraine link not found"

    def test_external_links_have_target_blank(self, soup):
        """External links (except mailto) should open in new tab."""
        external_hrefs = [
            "https://www.linkedin.com/in/arthurio/",
            "https://github.com/arthurio",
            "https://github.com/arthurio/fastapi-filter",
            "https://vshymanskyy.github.io/StandWithUkraine/",
        ]
        for href in external_hrefs:
            link = soup.find("a", href=href)
            assert link is not None, f"Link {href} not found"
            assert link.get("target") == "_blank", f"Link {href} missing target=_blank"

    def test_external_links_have_noopener(self, soup):
        """External links should have rel=noopener noreferrer for security."""
        external_hrefs = [
            "https://www.linkedin.com/in/arthurio/",
            "https://github.com/arthurio",
            "https://github.com/arthurio/fastapi-filter",
            "https://vshymanskyy.github.io/StandWithUkraine/",
        ]
        for href in external_hrefs:
            link = soup.find("a", href=href)
            assert link is not None, f"Link {href} not found"
            rel = link.get("rel", [])
            assert "noopener" in rel, f"Link {href} missing rel=noopener"
            assert "noreferrer" in rel, f"Link {href} missing rel=noreferrer"


# --------------------------------------------------------------------------- #
# 4. Navigation anchors
# --------------------------------------------------------------------------- #

class TestNavigation:
    """Navigation anchor links should point to existing sections."""

    def test_anchor_links_exist(self, soup):
        """Header nav should have anchor links for about, projects, skills, contact."""
        nav = soup.find("nav")
        assert nav is not None, "No <nav> element found"
        nav_text = str(nav)
        for anchor in ["#about", "#projects", "#skills", "#contact"]:
            assert anchor in nav_text, f"Anchor {anchor} not found in nav"

    def test_sections_have_matching_ids(self, soup):
        """Each anchor target section must exist in the page."""
        for section_id in ["about", "projects", "skills", "contact"]:
            section = soup.find(id=section_id)
            assert section is not None, f"Section with id='{section_id}' not found"

    def test_hero_section_has_id(self, soup):
        """Hero section must have id='hero' (spec-required anchor)."""
        hero = soup.find(id="hero")
        assert hero is not None, "Section with id='hero' not found"
        assert hero.name == "section", f"Expected <section>, got <{hero.name}>"

    def test_header_is_sticky(self, soup):
        """Header should have fixed positioning (sticky behavior)."""
        header = soup.find("header")
        assert header is not None
        classes = header.get("class", [])
        assert "fixed" in classes, "Header missing 'fixed' class for sticky behavior"

    def test_mobile_menu_toggle_exists(self, soup):
        """Hamburger menu button should exist for mobile."""
        button = soup.find("button", id="mobile-menu-toggle")
        assert button is not None, "Mobile menu toggle button not found"

    def test_mobile_menu_panel_exists(self, soup):
        """Mobile menu panel should exist."""
        menu = soup.find(id="mobile-menu")
        assert menu is not None, "Mobile menu panel not found"


# --------------------------------------------------------------------------- #
# 5. Meta tags
# --------------------------------------------------------------------------- #

class TestMetaTags:
    """Verify Open Graph, Twitter Card, and JSON-LD structured data."""

    def test_og_title(self, soup):
        og = soup.find("meta", property="og:title")
        assert og is not None, "og:title meta tag not found"
        assert og["content"] == "Arthur Rio - Software Engineer"

    def test_og_description(self, soup):
        og = soup.find("meta", property="og:description")
        assert og is not None, "og:description meta tag not found"
        assert len(og["content"]) > 10, "og:description is too short"

    def test_og_type(self, soup):
        og = soup.find("meta", property="og:type")
        assert og is not None, "og:type meta tag not found"
        assert og["content"] == "website"

    def test_og_url(self, soup):
        og = soup.find("meta", property="og:url")
        assert og is not None, "og:url meta tag not found"
        assert "arthurio.github.io" in og["content"]

    def test_og_image_removed(self, soup):
        """og:image was removed because the SVG favicon is not valid for og:image
        (social platforms require raster PNG/JPG). Verify it is absent."""
        og = soup.find("meta", property="og:image")
        assert og is None, "og:image meta tag should be absent (SVG is not valid for og:image)"

    def test_twitter_card(self, soup):
        tc = soup.find("meta", attrs={"name": "twitter:card"})
        assert tc is not None, "twitter:card meta tag not found"
        assert tc["content"] == "summary"

    def test_twitter_title(self, soup):
        tc = soup.find("meta", attrs={"name": "twitter:title"})
        assert tc is not None, "twitter:title meta tag not found"
        assert "Arthur Rio" in tc["content"]

    def test_twitter_description(self, soup):
        tc = soup.find("meta", attrs={"name": "twitter:description"})
        assert tc is not None, "twitter:description meta tag not found"
        assert len(tc["content"]) > 10

    def test_json_ld_person_schema(self, soup):
        script = soup.find("script", type="application/ld+json")
        assert script is not None, "JSON-LD script tag not found"
        data = json.loads(script.string)
        assert data["@type"] == "Person"
        assert data["name"] == "Arthur Rio"
        assert data["email"] == "arthur.rio44@gmail.com"
        assert data["jobTitle"] == "Software Engineer"
        assert data["worksFor"]["name"] == "Notivize"
        assert "https://www.linkedin.com/in/arthurio/" in data["sameAs"]
        assert "https://github.com/arthurio" in data["sameAs"]

    def test_meta_description(self, soup):
        desc = soup.find("meta", attrs={"name": "description"})
        assert desc is not None, "meta description not found"
        assert len(desc["content"]) > 20

    def test_favicon_link(self, soup):
        link = soup.find("link", rel="icon")
        assert link is not None, "Favicon link not found"
        assert link["href"] == "/favicon.svg"


# --------------------------------------------------------------------------- #
# 6. Dark mode toggle
# --------------------------------------------------------------------------- #

class TestDarkMode:
    """Verify dark mode toggle button and initialization script exist."""

    def test_theme_toggle_button_exists(self, soup):
        buttons = soup.find_all("button", attrs={"aria-label": "Toggle dark mode"})
        assert len(buttons) >= 1, "No theme toggle button found"

    def test_theme_toggle_has_sun_and_moon_icons(self, soup):
        sun_icons = soup.find_all(class_="theme-toggle-sun")
        moon_icons = soup.find_all(class_="theme-toggle-moon")
        assert len(sun_icons) >= 1, "Sun icon not found"
        assert len(moon_icons) >= 1, "Moon icon not found"

    def test_dark_mode_init_script(self, page_html):
        """The FOUC prevention script should read localStorage and set class."""
        assert 'localStorage.getItem("theme")' in page_html
        assert "dark" in page_html
        assert "prefers-color-scheme" in page_html

    def test_theme_toggle_script(self, page_html):
        """The toggle script should manipulate classList and localStorage."""
        assert "classList.toggle" in page_html or 'classList.toggle("dark")' in page_html
        assert "localStorage.setItem" in page_html


# --------------------------------------------------------------------------- #
# 7. CSS bundling
# --------------------------------------------------------------------------- #

class TestCSSBundling:
    """Verify the production build includes bundled CSS, not raw source paths."""

    def test_css_link_exists(self, soup):
        css_links = soup.find_all("link", rel="stylesheet")
        assert len(css_links) >= 1, "No stylesheet link found"

    def test_css_link_points_to_astro_bundle(self, soup):
        """CSS should be bundled under /_astro/, not /src/styles/global.css."""
        css_links = soup.find_all("link", rel="stylesheet")
        for link in css_links:
            href = link.get("href", "")
            assert "/src/styles/" not in href, (
                f"CSS link points to raw source: {href}"
            )
            assert "/_astro/" in href, (
                f"CSS link should be under /_astro/ bundle: {href}"
            )

    def test_css_file_is_loadable(self):
        """The bundled CSS file should be fetchable and non-empty."""
        resp = requests.get(f"{BASE_URL}/", timeout=10)
        soup = BeautifulSoup(resp.text, "html.parser")
        css_links = soup.find_all("link", rel="stylesheet")
        assert len(css_links) >= 1
        for link in css_links:
            href = link.get("href", "")
            css_resp = requests.get(f"{BASE_URL}{href}", timeout=10)
            assert css_resp.status_code == 200, f"CSS {href} returned {css_resp.status_code}"
            assert len(css_resp.text) > 100, f"CSS {href} is suspiciously small"


# --------------------------------------------------------------------------- #
# 8. Avatar image
# --------------------------------------------------------------------------- #

class TestAvatarImage:
    """Verify the GitHub avatar image is present in the hero section."""

    def test_avatar_img_src(self, soup):
        img = soup.find("img", alt="Arthur Rio")
        assert img is not None, "Avatar image not found"
        assert img["src"] == "https://github.com/arthurio.png"

    def test_avatar_img_dimensions(self, soup):
        img = soup.find("img", alt="Arthur Rio")
        assert img is not None
        assert img.get("width") == "128"
        assert img.get("height") == "128"


# --------------------------------------------------------------------------- #
# 9. Static assets
# --------------------------------------------------------------------------- #

class TestStaticAssets:
    """Verify static assets like favicon are accessible."""

    def test_favicon_svg_accessible(self):
        resp = requests.get(f"{BASE_URL}/favicon.svg", timeout=10)
        assert resp.status_code == 200, f"Favicon returned {resp.status_code}"
        assert len(resp.text) > 0


# --------------------------------------------------------------------------- #
# 10. Stand With Ukraine banner
# --------------------------------------------------------------------------- #

class TestStandWithUkraine:
    """Verify the Stand With Ukraine banner in the footer."""

    def test_ukraine_banner_image(self, soup):
        img = soup.find("img", alt="Stand With Ukraine banner")
        assert img is not None, "Stand With Ukraine banner image not found"
        assert "StandWithUkraine" in img["src"]

    def test_ukraine_banner_link(self, soup):
        link = soup.find("a", attrs={"aria-label": "Stand With Ukraine"})
        assert link is not None, "Stand With Ukraine link not found"
        assert link["href"] == "https://vshymanskyy.github.io/StandWithUkraine/"


# --------------------------------------------------------------------------- #
# 11. HTML structure and semantics
# --------------------------------------------------------------------------- #

class TestHTMLStructure:
    """Verify proper HTML structure and semantic elements."""

    def test_html_lang_attribute(self, soup):
        html_tag = soup.find("html")
        assert html_tag is not None
        assert html_tag.get("lang") == "en"

    def test_viewport_meta(self, soup):
        viewport = soup.find("meta", attrs={"name": "viewport"})
        assert viewport is not None
        assert "width=device-width" in viewport["content"]

    def test_main_element_exists(self, soup):
        main = soup.find("main")
        assert main is not None, "No <main> element found"

    def test_header_element_exists(self, soup):
        header = soup.find("header")
        assert header is not None, "No <header> element found"

    def test_footer_element_exists(self, soup):
        footer = soup.find("footer")
        assert footer is not None, "No <footer> element found"

    def test_nav_has_aria_label(self, soup):
        nav = soup.find("nav")
        assert nav is not None
        assert nav.get("aria-label") is not None, "Nav missing aria-label"


# --------------------------------------------------------------------------- #
# 12. Not found (404)
# --------------------------------------------------------------------------- #

class TestNotFound:
    """Verify non-existent pages return 404."""

    def test_nonexistent_page_returns_404(self):
        resp = requests.get(f"{BASE_URL}/nonexistent-page-xyz", timeout=10)
        assert resp.status_code == 404, f"Expected 404, got {resp.status_code}"


# --------------------------------------------------------------------------- #
# 13. Projects section detail
# --------------------------------------------------------------------------- #

class TestProjectsSection:
    """Verify the projects section content."""

    def test_projects_section_exists(self, soup):
        section = soup.find("section", id="projects")
        assert section is not None

    def test_fastapi_filter_name_visible(self, soup):
        section = soup.find("section", id="projects")
        text = section.get_text()
        assert "fastapi-filter" in text

    def test_project_tags(self, soup):
        section = soup.find("section", id="projects")
        text = section.get_text()
        assert "Python" in text
        assert "FastAPI" in text
        assert "Open Source" in text
