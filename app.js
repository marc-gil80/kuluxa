const express = require('express');
const cors = require('cors');
const path = require('path');
const exphbs = require('express-handlebars');

// 🔐 Configurações do Twilio (substitua com suas credenciais)
const TWILIO_CONFIG = {
    accountSid: 'ACda023023417e1a3e463d37784f6185e0', // Seu Account SID
    authToken: '6a8657b6f4cc49646d1ae01fb263da84', // Seu Auth Token
    phoneNumber: '+1 567 400 4640' // Seu número Twilio comprado
};

// Inicializar cliente Twilio
const twilio = require('twilio')(TWILIO_CONFIG.accountSid, TWILIO_CONFIG.authToken);

// Inicializar Express
const app = express();
const PORT = process.env.PORT || 8081;

// 📝 Configuração do Handlebars
app.engine('handlebars', exphbs.engine({
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'views/layouts'),
    partialsDir: path.join(__dirname, 'views/partials'),
    helpers: {
        json: function(context) {
            return JSON.stringify(context, null, 2  );
        },
        formatDate: function(date) {
            return new Date(date).toLocaleString('pt-BR');
        },
        eq: function(a, b) {
            return a === b;
        },
        gt: function(a, b) {
            return a > b;
        }
    }
}));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Middleware de logging
app.use((req, res, next) => {
    console.log(`📱 [${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// 🚀 Rota para enviar SMS
app.post('/sms', async (req, res) => {
    try {
        console.log('📱 Recebendo solicitação de SMS...');
        const { to, body: message } = req.body;

        // Validações
        if (!to) {
            return res.status(400).json({
                success: false,
                error: 'Número de telefone é obrigatório'
            });
        }

        if (!message) {
            return res.status(400).json({
                success: false,
                error: 'Mensagem é obrigatória'
            });
        }

        console.log(`📤 Enviando SMS real para: ${to}`);
        console.log(`📝 Mensagem: ${message}`);

        // 🚀 ENVIAR SMS REAL VIA TWILIO
        const twilioMessage = await twilio.messages.create({
            body: message,
            from: TWILIO_CONFIG.phoneNumber,
            to: to
        });

        console.log('✅ SMS enviado com sucesso via Twilio!');
        console.log('📋 Status:', twilioMessage.status);
        console.log('🆔 Message SID:', twilioMessage.sid);

        res.json({
            success: true,
            message: 'SMS enviado com sucesso via Twilio!',
            data: {
                to: to,
                message: message,
                messageId: twilioMessage.sid,
                status: twilioMessage.status,
                timestamp: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('❌ Erro ao enviar SMS:', error);
        
        res.status(500).json({
            success: false,
            error: `Erro Twilio: ${error.message}`,
            code: error.code
        });
    }
});

// 🩺 Rota de saúde do sistema
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'kuluxa-twilio-api',
        timestamp: new Date().toISOString(),
        twilio: {
            configured: !!TWILIO_CONFIG.accountSid && TWILIO_CONFIG.accountSid !== 'ACda023023417e1a3e463d37784f6185e0',
            phoneNumber: TWILIO_CONFIG.phoneNumber
        }
    });
});

// 🏠 Rota principal - Agora com template Handlebars
app.get('/', (req, res) => {
    res.render('index');
});

// 📊 Dashboard para gerenciar SMS
app.get('/da', (req, res) => {
    res.render('da', {
        title: 'Dashboard - KULUXA SMS',
        twilioNumber: TWILIO_CONFIG.phoneNumber,
        stats: {
            totalMessages: 0,
            successful: 0,
            failed: 0
        },
        recentMessages: []
    });
});

app.get('/jogo', (req, res) => {
    res.render('jogo', {
        title: 'Jogo - KULUXA SMS',
        twilioNumber: TWILIO_CONFIG.phoneNumber
    });
} );


app.get('/dashboard', (req, res) => {
    res.render('dashboard', {
        title: 'dashboard - KULUXA SMS',
        twilioNumber: TWILIO_CONFIG.phoneNumber
    });
});


// 📋 Página para enviar SMS via formulário
app.get('/send-sms', (req, res) => {
    res.render('send-sms', {
        title: 'Enviar SMS - KULUXA',
        twilioNumber: TWILIO_CONFIG.phoneNumber
    });
});

// 📨 Rota para processar envio de SMS via formulário
app.post('/send-sms-form', async (req, res) => {
    try {
        const { phone, message } = req.body;

        if (!phone || !message) {
            return res.render('send-sms', {
                title: 'Enviar SMS - KULUXA',
                twilioNumber: TWILIO_CONFIG.phoneNumber,
                error: 'Número e mensagem são obrigatórios!',
                formData: req.body
            });
        }

        console.log(`📤 Enviando SMS via formulário para: ${phone}`);

        const twilioMessage = await twilio.messages.create({
            body: message,
            from: TWILIO_CONFIG.phoneNumber,
            to: phone
        });

        console.log('✅ SMS enviado com sucesso!');

        res.render('send-sms', {
            title: 'Enviar SMS - KULUXA',
            twilioNumber: TWILIO_CONFIG.phoneNumber,
            success: 'SMS enviado com sucesso!',
            messageId: twilioMessage.sid,
            formData: { phone: '', message: '' }
        });

    } catch (error) {
        console.error('❌ Erro ao enviar SMS:', error);
        
        res.render('send-sms', {
            title: 'Enviar SMS - KULUXA',
            twilioNumber: TWILIO_CONFIG.phoneNumber,
            error: `Erro: ${error.message}`,
            formData: req.body
        });
    }
});

// ℹ️ Página sobre a API
app.get('/about', (req, res) => {
    res.render('about', {
        title: 'Sobre - KULUXA SMS API',
        features: [
            'Envio de SMS em tempo real',
            'Integração com Twilio',
            'Dashboard de monitoramento',
            'API RESTful',
            'Templates Handlebars'
        ],
        version: '1.0.0'
    });
});

// ✅ Middleware para rotas não encontradas
app.use((req, res) => {
    res.status(404).render('404', {
        title: 'Página Não Encontrada',
        url: req.url
    });
});

// Middleware de tratamento de erros global
app.use((error, req, res, next) => {
    console.error('💥 Erro não tratado:', error);
    res.status(500).render('error', {
        title: 'Erro Interno',
        error: process.env.NODE_ENV === 'development' ? error : {}
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log('🌱 KULUXA BACKEND COM TWILIO E HANDLEBARS INICIADO!');
    console.log('='.repeat(60));
    console.log(`📍 Servidor: http://localhost:${PORT}`);
    console.log(`📞 SMS Endpoint: http://localhost:${PORT}/sms`);
    console.log(`❤️  Health: http://localhost:${PORT}/health`);
    console.log(`📊 Dashboard: http://localhost:${PORT}/dashboard`);
    console.log(`📨 Enviar SMS: http://localhost:${PORT}/send-sms`);
    console.log(`🔐 Twilio Configurado: ${TWILIO_CONFIG.accountSid ? 'SIM' : 'NÃO'}`);
    console.log(`📱 Número Twilio: ${TWILIO_CONFIG.phoneNumber}`);
    console.log('='.repeat(60));
});