const DEFAULT_ENV = 'prod';

const ENV_CONFIG = {
    prod: {
        token: '8afbb7f6-f247-4b73-9366-635aaa7c9b1f',
        apiUrl: 'https://www.govmap.gov.il/govmap/api/govmap.api.js',
        pageTitle: 'prod'
    },
    stage: {
        token: 'ce39f4d4-93ac-4f6f-bb70-9618a4c6b657',
        apiUrl: 'https://stage.govmap.gov.il/govmap/api/govmap.api.js',
        pageTitle: 'test'
    },
    dev: {
        token: '8c430f7f-1e21-4434-b256-c5e91fac4005',
        apiUrl: 'https://dev.govmap.gov.il/govmap/api/govmap.api.js',
        pageTitle: 'dev'
    }
};

function resolveSanityEnv() {
    if (typeof window === 'undefined' || !window.location) {
        return DEFAULT_ENV;
    }

    try {
        const params = new URLSearchParams(window.location.search);
        const fromUrl = params.get('env');

        if (fromUrl && ENV_CONFIG[fromUrl]) {
            try {
                sessionStorage.setItem('sanityEnv', fromUrl);
            } catch (e) {
                /* ignore */
            }

            return fromUrl;
        }

        const fromStorage = sessionStorage.getItem('sanityEnv');

        if (fromStorage && ENV_CONFIG[fromStorage]) {
            return fromStorage;
        }
    } catch (e) {
        /* ignore */
    }

    return DEFAULT_ENV;
}

const env = resolveSanityEnv();

const activeEnvConfig = ENV_CONFIG[env] || ENV_CONFIG[DEFAULT_ENV];

const GOVMAP_TOKEN = activeEnvConfig.token;
const GOVMAP_API_URL = activeEnvConfig.apiUrl;
const SANITY_PAGE_TITLE = activeEnvConfig.pageTitle;

/** Long tooltip sample (same as test/index.js tooltip1) for displayGeometries demos */
const tooltip1 = `iNet; 11-953-37 : מספר רישוי ואז אוה עדל שלה משה נמר נמר עד מתי כמה הודים כן לא אולי לא יודע אלפרד מה שלומך
Driver's name : GPS

תאריך: 2025-08-17
שעה: \r\n 16:30:51

סטטוס: ACC ;
פועל: מהירות:

65: קילומטראז': 5.97 ק"מ; אות:

19; סוללה: 100% רמת דלק: 0%
`;

const setLayerSldExampleLayer = 'statistic_areas_2011';

const POP_TOTAL_COLORS = ['#fee5d9', '#fcbba1', '#fc9272', '#fb6a4a', '#de2d26', '#a50f15'];

// Features below 3000 get an outline only, so they stay visible and clickable with no
// background. ElseFilter matches whatever no other rule in the same FeatureTypeStyle matched,
// which is why the labels live in a second FeatureTypeStyle: a rule with no filter there would
// match every feature and leave ElseFilter with nothing.
const popTotalOtherRule = `
    <Rule>
      <Name>other</Name>
      <Title>Below 3000</Title>
      <ElseFilter/>
      <PolygonSymbolizer>
        <Stroke>
          <CssParameter name="stroke">#000000</CssParameter>
          <CssParameter name="stroke-width">0.5</CssParameter>
        </Stroke>
      </PolygonSymbolizer>
    </Rule>`;

// The one condition of the example: the features it matches are drawn (and clickable).
const popTotalFilter = `<ogc:Filter>
            <ogc:PropertyIsGreaterThanOrEqualTo>
              <ogc:PropertyName>pop_total</ogc:PropertyName>
              <ogc:Literal>3000</ogc:Literal>
            </ogc:PropertyIsGreaterThanOrEqualTo>
          </ogc:Filter>`;

// A TextSymbolizer needs its own FeatureTypeStyle when the SLD has an ElseFilter: a rule with no
// filter in the same one would match every feature and leave the ElseFilter with nothing.
// Without the rest shown, the labels carry the same filter, so only the drawn features get one.
// The label uses numberFormat, because a bare PropertyName prints a number with its decimals.
// The pattern keeps only the decimals a value has (4200 stays 4200, 34.56 stays 34.56).
// numberFormat gives null for a text value, so isNull sends that value to the plain field.
function popTotalLabelStyle(showOthers) {
    const field = setLayerCategoryStyleExampleLabelField;
    return `
      <FeatureTypeStyle>
        <Rule>
          <Name>labels</Name>${showOthers ? '' : `\n          ${popTotalFilter}`}
          <TextSymbolizer>
            <Label>
              <ogc:Function name="if_then_else">
                <ogc:Function name="isNull">
                  <ogc:Function name="numberFormat">
                    <ogc:Literal>0.##############</ogc:Literal>
                    <ogc:PropertyName>${field}</ogc:PropertyName>
                  </ogc:Function>
                </ogc:Function>
                <ogc:PropertyName>${field}</ogc:PropertyName>
                <ogc:Function name="numberFormat">
                  <ogc:Literal>0.##############</ogc:Literal>
                  <ogc:PropertyName>${field}</ogc:PropertyName>
                </ogc:Function>
              </ogc:Function>
            </Label>
            <Font>
              <CssParameter name="font-family">Arial</CssParameter>
              <CssParameter name="font-size">11</CssParameter>
              <CssParameter name="font-weight">bold</CssParameter>
            </Font>
            <Fill>
              <CssParameter name="fill">#222222</CssParameter>
            </Fill>
          </TextSymbolizer>
        </Rule>
      </FeatureTypeStyle>`;
}

function buildSetLayerSldExample(options) {
    const showOthers = options.showOthers;
    const withLabels = options.withLabels;
    return `<?xml version="1.0" encoding="UTF-8"?>
<StyledLayerDescriptor version="1.0.0"
  xmlns="http://www.opengis.net/sld"
  xmlns:ogc="http://www.opengis.net/ogc"
  xmlns:xlink="http://www.w3.org/1999/xlink">
  <NamedLayer>
    <Name>govmap:layer_${setLayerSldExampleLayer}</Name>
    <UserStyle>
      <Title>Show specific areas</Title>
      <FeatureTypeStyle>
        <Rule>
          <Name>Area 1</Name>
          ${popTotalFilter}
          <PolygonSymbolizer>
            <Fill>
              <CssParameter name="fill">#ff0000</CssParameter>
              <CssParameter name="fill-opacity">0.6</CssParameter>
            </Fill>
            <Stroke>
              <CssParameter name="stroke">#000000</CssParameter>
              <CssParameter name="stroke-width">1</CssParameter>
            </Stroke>
          </PolygonSymbolizer>
        </Rule>${showOthers ? popTotalOtherRule : ''}
      </FeatureTypeStyle>${withLabels ? popTotalLabelStyle(showOthers) : ''}
    </UserStyle>
  </NamedLayer>
</StyledLayerDescriptor>`;
}

const setLayerCategoryStyleExampleField = 'shem_yishuv';

const setLayerCategoryStyleExampleCategories = JSON.stringify(
    [
        {
            value: 'גבעתיים',
            fillColor: POP_TOTAL_COLORS[POP_TOTAL_COLORS.length - 1],
            opacity: 0.8,
            outlineColor: '#000000',
            outlineWidth: 1
        }
    ],
    null,
    2
);

const setLayerRangeStyleExampleField = 'age_0_14';

const setLayerRangeStyleExampleRanges = JSON.stringify(
    Array.from({ length: 5 }, ((_, i) => ({
        min: 500 + i * 100,
        max: 600 + i * 100,
        fillColor: POP_TOTAL_COLORS[i],
        opacity: 0.8,
        outlineColor: '#000000',
        outlineWidth: 1
    }))),
    null,
    2
);

const setLayerCategoryStyleExampleDefault = {
    fillColor: '#FFFFFF',
    opacity: 0.3,
    outlineColor: '#000000',
    outlineWidth: 0.5
};

const setLayerCategoryStyleExampleLabelField = 'pop_total';