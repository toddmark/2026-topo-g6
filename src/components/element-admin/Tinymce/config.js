export const body_class = `panel-body`;

export const themeMap = {
    light: {
        skin_url: "/static/js/tinymce/skins/ui/oxide",
        content_css: "/static/js/tinymce/skins/ui/oxide/content.min.css",
        content_style: ``,
    },
    dark: {
        skin_url: "/static/js/tinymce/skins/ui/oxide-dark",
        content_css: "/static/js/tinymce/skins/ui/oxide-dark/content.min.css",
        content_style: `.${body_class}{ background-color: #222f3e; color: #fff}`,
    }
};
