module.exports = {
    chainWebpack: config => {
        // Terser 1 uses OpenSSL's legacy MD4 hash for its cache keys.
        config.optimization.minimizer('terser').tap(args => {
            args[0].cache = false;
            return args;
        });

        config
            .plugin('html')
            .tap(args => {
                args[0].title = "Activity Conversion Calculator";
                return args;
            })
    }
}
